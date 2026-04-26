import { useMemo, useState } from "react";
import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, RADIUS, SPACING } from "../theme/theme";

export default function SavedScreen({ navigation, savedArticles }) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredSavedArticles = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    if (!normalizedQuery) return savedArticles;
    return savedArticles.filter((article) =>
      article.title.toLowerCase().includes(normalizedQuery),
    );
  }, [savedArticles, searchQuery]);

  const headerComponent = (
    <View style={styles.header}>
      <Text style={styles.title}>Saved</Text>
      <Pressable
        style={styles.searchIconButton}
        onPress={() => setIsSearchOpen((value) => !value)}
        hitSlop={8}
      >
        <Ionicons
          name={isSearchOpen ? "close" : "search-outline"}
          size={24}
          color={COLORS.textPrimary}
        />
      </Pressable>
    </View>
  );

  return (
    <FlatList
      data={filteredSavedArticles}
      keyExtractor={(item) => item.sourceUrl}
      style={styles.container}
      contentContainerStyle={styles.content}
      ListHeaderComponent={
        <View>
          {headerComponent}
          {isSearchOpen && (
            <View style={styles.searchRow}>
              <Ionicons
                name="search-outline"
                size={18}
                color={COLORS.textSecondary}
              />
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Search saved articles..."
                placeholderTextColor={COLORS.textSecondary}
                style={styles.searchInput}
              />
            </View>
          )}
        </View>
      }
      renderItem={({ item: article }) => (
        <Pressable
          style={styles.rowCard}
          onPress={() => navigation.navigate("ArticleDetail", { article })}
        >
          <Image source={{ uri: article.image }} style={styles.rowImage} />
          <Text style={styles.rowTitle} numberOfLines={2}>
            {article.title}
          </Text>
        </Pressable>
      )}
      ListEmptyComponent={
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>
            {savedArticles.length === 0
              ? "No saved stories yet."
              : "No saved article matches that search."}
          </Text>
          <Text style={styles.emptyText}>
            {savedArticles.length === 0
              ? "Bookmark an article from Home and it will show up here."
              : "Try another keyword to find your saved article."}
          </Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.cream },
  content: {
    paddingTop: 56,
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
    paddingBottom: 32,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.sm,
  },
  title: {
    fontSize: 40,
    fontWeight: "800",
    color: COLORS.textPrimary,
    letterSpacing: -0.8,
  },
  searchIconButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#F1E7DB",
    alignItems: "center",
    justifyContent: "center",
  },
  searchRow: {
    marginBottom: SPACING.md,
    backgroundColor: COLORS.warmWhite,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: RADIUS.card,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
  },
  searchInput: { flex: 1, fontSize: 15, color: COLORS.textPrimary },
  emptyCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.card,
    padding: SPACING.lg,
  },
  emptyTitle: { fontSize: 18, fontWeight: "700", color: COLORS.textPrimary },
  emptyText: {
    marginTop: SPACING.xs,
    color: COLORS.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  rowCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    backgroundColor: "#EFE7DD",
    borderRadius: 18,
    padding: 9,
  },
  rowImage: { width: 58, height: 58, borderRadius: 14 },
  rowTitle: {
    flex: 1,
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: "600",
    lineHeight: 22,
    letterSpacing: -0.1,
  },
});
