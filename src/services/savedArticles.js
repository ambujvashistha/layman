import { supabase } from "../lib/supabase";

function mapRowToArticle(row) {
  return {
    id: row.source_url,
    title: row.title,
    image: row.image,
    sourceUrl: row.source_url,
    summaryParts: row.summary_parts || ["", "", ""],
    suggestions: row.suggestions || [
      "Why does this story matter right now?",
      "How could this affect regular users?",
      "What should I watch next about this?",
    ],
  };
}

export async function fetchSavedArticlesForUser(userId) {
  if (!supabase || !userId)
    return { data: [], error: "Missing Supabase session" };

  const { data, error } = await supabase
    .from("saved_articles")
    .select(
      "article_id,title,image,source_url,summary_parts,suggestions,created_at",
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) return { data: [], error: error.message };
  return { data: (data || []).map(mapRowToArticle), error: "" };
}

export async function upsertSavedArticle(userId, article) {
  if (!supabase || !userId) return { error: "Missing Supabase session" };

  const payload = {
    user_id: userId,
    article_id: article.sourceUrl,
    title: article.title,
    image: article.image,
    source_url: article.sourceUrl,
    summary_parts: article.summaryParts,
    suggestions: article.suggestions || [],
  };

  const { error } = await supabase.from("saved_articles").upsert(payload, {
    onConflict: "user_id,source_url",
  });
  return { error: error?.message || "" };
}

export async function deleteSavedArticle(userId, sourceUrl) {
  if (!supabase || !userId) return { error: "Missing Supabase session" };
  const { error } = await supabase
    .from("saved_articles")
    .delete()
    .eq("user_id", userId)
    .eq("source_url", sourceUrl);
  return { error: error?.message || "" };
}
