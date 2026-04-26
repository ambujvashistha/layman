import { useMemo, useState } from "react";
import {
  Alert,
  Image,
  Linking as RNLinking,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Sharing from "expo-sharing";
import * as FileSystem from "expo-file-system";
import * as Linking from "expo-linking";
import { COLORS, RADIUS, SPACING } from "../theme/theme";

export default function ArticleDetailScreen({
  route,
  navigation,
  onToggleSave,
  savedArticles,
}) {
  const params = route.params || {};
  const summaryPartsFromParams = Array.isArray(params.summaryParts)
    ? params.summaryParts
    : (() => {
        try {
          const parsed = JSON.parse(params.summaryParts || "[]");
          return Array.isArray(parsed) ? parsed : [];
        } catch {
          return [];
        }
      })();
  const article = {
    id: params.id || params.article?.id || "deep-link-article",
    title: params.title || params.article?.title || "Layman article",
    image:
      params.image ||
      params.article?.image ||
      "https://images.unsplash.com/photo-1495020689067-958852a7765e?auto=format&fit=crop&w=1200&q=80",
    sourceUrl:
      params.sourceUrl || params.article?.sourceUrl || "https://newsdata.io",
    summaryParts: summaryPartsFromParams.length
      ? summaryPartsFromParams
      : params.article?.summaryParts || ["", "", ""],
    suggestions: params.suggestions || params.article?.suggestions || [],
  };
  const [partIndex, setPartIndex] = useState(0);

  const isSaved = useMemo(
    () => savedArticles.some((item) => item.sourceUrl === article.sourceUrl),
    [savedArticles, article.sourceUrl],
  );

  const onShareArticle = async () => {
    const deepLink = Linking.createURL("article", {
      queryParams: {
        id: article.id,
        title: article.title,
        image: article.image,
        sourceUrl: article.sourceUrl,
        summaryParts: JSON.stringify(article.summaryParts),
      },
    });

    const shareText = `Read this in Layman:\n${article.title}\n\nOpen in app: ${deepLink}\nOriginal source: ${article.sourceUrl}`;

    try {
      await Share.share({
        message: shareText,
        title: article.title,
      });

      if (await Sharing.isAvailableAsync()) {
        const fileUri = `${FileSystem.cacheDirectory}layman-share-${article.id}.txt`;
        await FileSystem.writeAsStringAsync(fileUri, shareText, {
          encoding: FileSystem.EncodingType.UTF8,
        });
        await Sharing.shareAsync(fileUri);
      }
    } catch (error) {
      Alert.alert("Share failed", "Could not share this article right now.");
    }
  };

  const cleanSummary = (article.summaryParts?.[partIndex] || "")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .trim();

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.topBar}>
          <Pressable onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
          </Pressable>
          <View style={styles.topIcons}>
            <Pressable onPress={() => RNLinking.openURL(article.sourceUrl)}>
              <Ionicons
                name="link-outline"
                size={22}
                color={COLORS.textPrimary}
              />
            </Pressable>
            <Pressable onPress={() => onToggleSave(article)}>
              <Ionicons
                name={isSaved ? "bookmark" : "bookmark-outline"}
                size={22}
                color={COLORS.textPrimary}
              />
            </Pressable>
            <Pressable onPress={onShareArticle}>
              <Ionicons
                name="share-social-outline"
                size={22}
                color={COLORS.textPrimary}
              />
            </Pressable>
          </View>
        </View>

        <Text style={styles.headline} numberOfLines={2}>
          {article.title}
        </Text>
        <Image source={{ uri: article.image }} style={styles.image} />

        <View style={styles.contentCard}>
          <Text style={styles.contentText} numberOfLines={6}>
            {cleanSummary}
          </Text>
        </View>
        <View style={styles.partsRow}>
          {[0, 1, 2].map((index) => (
            <Pressable
              key={index}
              style={[styles.dot, partIndex === index && styles.dotActive]}
              onPress={() => setPartIndex(index)}
            />
          ))}
        </View>
      </ScrollView>

      <Pressable
        style={styles.askButton}
        onPress={() => navigation.navigate("AskLayman", { article })}
      >
        <Text style={styles.askText}>Ask Layman</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.cream,
    paddingHorizontal: SPACING.lg,
    paddingTop: 64,
  },
  content: { paddingBottom: 120 },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  topIcons: { flexDirection: "row", alignItems: "center", gap: SPACING.md },
  headline: {
    marginTop: SPACING.lg,
    fontSize: 28,
    lineHeight: 36,
    fontWeight: "800",
    color: COLORS.textPrimary,
  },
  image: {
    width: "100%",
    height: 220,
    borderRadius: RADIUS.card,
    marginTop: SPACING.md,
  },
  contentCard: {
    marginTop: SPACING.md,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.card,
    padding: SPACING.md,
    minHeight: 182,
    justifyContent: "center",
  },
  contentText: {
    color: COLORS.textPrimary,
    fontSize: 16,
    lineHeight: 28,
    fontWeight: "500",
  },
  partsRow: {
    marginTop: SPACING.md,
    flexDirection: "row",
    justifyContent: "center",
    gap: SPACING.xs,
  },
  dot: { width: 8, height: 8, borderRadius: 99, backgroundColor: "#E4C7B1" },
  dotActive: { backgroundColor: COLORS.orange },
  askButton: {
    position: "absolute",
    left: SPACING.lg,
    right: SPACING.lg,
    bottom: SPACING.lg,
    backgroundColor: COLORS.orange,
    borderRadius: RADIUS.pill,
    alignItems: "center",
    paddingVertical: 16,
  },
  askText: { color: COLORS.warmWhite, fontSize: 17, fontWeight: "700" },
});
