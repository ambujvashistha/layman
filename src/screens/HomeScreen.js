import { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  FlatList,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { fetchLatestNews, fetchSearchSuggestions, searchNews } from "../data/data";
import { COLORS, RADIUS, SPACING } from "../theme/theme";

const RECENT_SEARCHES_KEY = "layman_recent_searches";

function ArticleRow({ article, onPress }) {
  return (
    <Pressable style={styles.rowCard} onPress={onPress}>
      <Image source={{ uri: article.image }} style={styles.rowImage} />
      <Text style={styles.rowTitle} numberOfLines={2}>
        {article.title}
      </Text>
    </Pressable>
  );
}

export default function HomeScreen({ navigation }) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [suggestionError, setSuggestionError] = useState("");
  const [recentSearches, setRecentSearches] = useState([]);
  const overlayOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let isActive = true;

    const loadLatest = async () => {
      setLoading(true);
      const result = await fetchLatestNews();
      if (!isActive) return;
      setArticles(result.articles);
      setFetchError(result.error);
      setLoading(false);
    };

    loadLatest();

    return () => {
      isActive = false;
    };
  }, []);

  useEffect(() => {
    const loadRecentSearches = async () => {
      try {
        const persisted = await AsyncStorage.getItem(RECENT_SEARCHES_KEY);
        if (!persisted) return;
        const parsed = JSON.parse(persisted);
        if (Array.isArray(parsed)) {
          setRecentSearches(parsed.slice(0, 8));
        }
      } catch {
        setRecentSearches([]);
      }
    };
    loadRecentSearches();
  }, []);

  useEffect(() => {
    Animated.timing(overlayOpacity, {
      toValue: isSearchOpen ? 1 : 0,
      duration: 180,
      useNativeDriver: true,
    }).start();
  }, [isSearchOpen, overlayOpacity]);

  useEffect(() => {
    if (!isSearchOpen) {
      setSuggestions([]);
      setSuggestionError("");
      return;
    }

    let isActive = true;
    let debounceTimer;

    const loadSuggestions = async () => {
      const result = await fetchSearchSuggestions(searchInput);
      if (!isActive) return;
      setSuggestions(result.suggestions);
      setSuggestionError(result.error);
    };

    debounceTimer = setTimeout(loadSuggestions, 350);

    return () => {
      isActive = false;
      clearTimeout(debounceTimer);
    };
  }, [isSearchOpen, searchInput]);

  const featuredArticles = useMemo(() => articles.slice(0, 5), [articles]);

  const onSearchSubmit = async (query) => {
    const normalizedQuery = query.trim();
    if (!normalizedQuery) {
      const latest = await fetchLatestNews();
      setArticles(latest.articles);
      setFetchError(latest.error);
      setSuggestions([]);
      return;
    }

    const updatedRecentSearches = [normalizedQuery, ...recentSearches.filter((item) => item.toLowerCase() !== normalizedQuery.toLowerCase())].slice(0, 8);
    setRecentSearches(updatedRecentSearches);
    AsyncStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updatedRecentSearches));

    setLoading(true);
    const result = await searchNews(normalizedQuery);
    setArticles(result.articles);
    setFetchError(result.error);
    setLoading(false);
    setSuggestions([]);
    setIsSearchOpen(false);
  };

  const closeSearchModal = () => {
    setIsSearchOpen(false);
    setSearchInput("");
    setSuggestions([]);
    setSuggestionError("");
  };

  const headerComponent = (
    <View>
      <View style={styles.header}>
        <Text style={styles.logo}>Layman</Text>
        <Pressable onPress={() => setIsSearchOpen(true)} hitSlop={8}>
          <Ionicons name="search-outline" size={24} color={COLORS.textPrimary} />
        </Pressable>
      </View>
      <Text style={styles.sectionTitle}>Featured</Text>
      <FlatList
        horizontal
        data={featuredArticles}
        keyExtractor={(item) => item.id}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.carouselList}
        renderItem={({ item }) => (
          <Pressable onPress={() => navigation.navigate("ArticleDetail", { article: item })} style={styles.featureCard}>
            <Image source={{ uri: item.image }} style={styles.featureImage} />
            <LinearGradient colors={["transparent", "rgba(0,0,0,0.65)"]} style={styles.featureOverlay}>
              <Text style={styles.featureTitle} numberOfLines={2}>
                {item.title}
              </Text>
            </LinearGradient>
          </Pressable>
        )}
      />
      <View style={styles.picksHeader}>
        <Text style={styles.sectionTitle}>Today&apos;s Picks</Text>
        <Text style={styles.viewAll}>{articles.length} results</Text>
      </View>
      {!!fetchError && <Text style={styles.errorText}>{fetchError}</Text>}
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={articles}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        ListHeaderComponent={headerComponent}
        renderItem={({ item }) => (
          <ArticleRow article={item} onPress={() => navigation.navigate("ArticleDetail", { article: item })} />
        )}
        ListEmptyComponent={
          loading ? (
            <View style={styles.loadingState}>
              <ActivityIndicator color={COLORS.orangeDeep} />
              <Text style={styles.emptyText}>Fetching articles...</Text>
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>No matching stories found.</Text>
              <Text style={styles.emptyText}>Try a different keyword.</Text>
            </View>
          )
        }
      />
      <Modal visible={isSearchOpen} transparent animationType="none" onRequestClose={closeSearchModal}>
        <Animated.View style={[styles.modalBackdrop, { opacity: overlayOpacity }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={closeSearchModal} />
          <View style={styles.modalSheet}>
            <View style={styles.searchModeHeader}>
              <Pressable onPress={closeSearchModal} hitSlop={8}>
                <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
              </Pressable>
              <View style={styles.searchRow}>
                <Ionicons name="search-outline" size={18} color={COLORS.textSecondary} />
                <TextInput
                  value={searchInput}
                  onChangeText={setSearchInput}
                  placeholder="Search headlines or keywords"
                  placeholderTextColor={COLORS.textSecondary}
                  style={styles.searchInput}
                  returnKeyType="search"
                  autoFocus
                  onSubmitEditing={() => onSearchSubmit(searchInput)}
                />
              </View>
            </View>
            {!!suggestionError && <Text style={styles.errorText}>{suggestionError}</Text>}
            {recentSearches.length > 0 && searchInput.trim().length < 2 && (
              <View style={styles.recentWrap}>
                <Text style={styles.recentTitle}>Recent searches</Text>
                {recentSearches.map((item) => (
                  <Pressable key={item} style={styles.suggestionRow} onPress={() => onSearchSubmit(item)}>
                    <Ionicons name="time-outline" size={16} color={COLORS.textSecondary} />
                    <Text style={styles.suggestionText} numberOfLines={1}>
                      {item}
                    </Text>
                  </Pressable>
                ))}
              </View>
            )}
            {suggestions.length > 0 && (
              <View style={styles.suggestionsPanel}>
                {suggestions.map((item) => (
                  <Pressable
                    key={item.id}
                    style={styles.suggestionRow}
                    onPress={() => {
                      setSearchInput(item.query);
                      onSearchSubmit(item.query);
                    }}
                  >
                    <Ionicons name={item.type === "keyword" ? "pricetag-outline" : "newspaper-outline"} size={16} color={COLORS.textSecondary} />
                    <Text style={styles.suggestionText} numberOfLines={1}>
                      {item.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            )}
          </View>
        </Animated.View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.cream },
  content: { paddingHorizontal: SPACING.lg, paddingTop: 64, paddingBottom: SPACING.xl, gap: SPACING.md },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  logo: { fontSize: 32, fontWeight: "800", color: COLORS.textPrimary },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(30, 22, 16, 0.28)",
    justifyContent: "flex-start",
    paddingTop: 56,
  },
  modalSheet: {
    marginHorizontal: SPACING.md,
    backgroundColor: COLORS.warmWhite,
    borderRadius: 24,
    padding: SPACING.md,
  },
  searchModeHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  searchRow: {
    flex: 1,
    backgroundColor: "#F4EDE5",
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 9,
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
  },
  searchInput: { flex: 1, fontSize: 15, color: COLORS.textPrimary },
  suggestionsPanel: {
    marginTop: SPACING.sm,
    backgroundColor: "#FFF9F4",
    borderRadius: RADIUS.card,
    paddingHorizontal: SPACING.xs,
    paddingVertical: SPACING.xs,
  },
  recentWrap: {
    marginTop: SPACING.sm,
    backgroundColor: "#FFF9F4",
    borderRadius: RADIUS.card,
    paddingHorizontal: SPACING.xs,
    paddingVertical: SPACING.xs,
  },
  recentTitle: { color: COLORS.textSecondary, fontWeight: "700", fontSize: 12, marginVertical: 6, marginHorizontal: 10 },
  suggestionRow: {
    marginTop: 2,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  suggestionText: { color: COLORS.textPrimary, fontSize: 14, fontWeight: "500", flex: 1 },
  sectionTitle: { fontSize: 20, fontWeight: "700", color: COLORS.textPrimary },
  carouselList: { gap: SPACING.md, paddingRight: SPACING.md },
  featureCard: { width: 290, height: 220, borderRadius: RADIUS.card, overflow: "hidden" },
  featureImage: { width: "100%", height: "100%" },
  featureOverlay: { position: "absolute", left: 0, right: 0, bottom: 0, padding: SPACING.md, minHeight: 94, justifyContent: "flex-end" },
  featureTitle: { color: COLORS.warmWhite, fontSize: 20, fontWeight: "700", lineHeight: 28 },
  picksHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: SPACING.sm },
  viewAll: { color: COLORS.orangeDeep, fontWeight: "700" },
  errorText: { color: "#A4472E", marginTop: 8, fontSize: 12 },
  rowCard: { flexDirection: "row", backgroundColor: COLORS.card, borderRadius: RADIUS.card, padding: SPACING.sm, gap: SPACING.sm, alignItems: "center" },
  rowImage: { width: 72, height: 72, borderRadius: 14 },
  rowTitle: { flex: 1, color: COLORS.textPrimary, fontSize: 15, fontWeight: "600", lineHeight: 22 },
  loadingState: {
    marginTop: SPACING.md,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.card,
    padding: SPACING.lg,
    alignItems: "center",
    gap: 8,
  },
  emptyState: {
    marginTop: SPACING.md,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.card,
    padding: SPACING.lg,
    alignItems: "center",
  },
  emptyTitle: { color: COLORS.textPrimary, fontWeight: "700", fontSize: 16 },
  emptyText: { color: COLORS.textSecondary, marginTop: 4 },
});
