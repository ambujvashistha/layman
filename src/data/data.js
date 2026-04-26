import { MOCK_ARTICLES } from "./mockArticles";

const NEWS_DATA_BASE_URL = "https://newsdata.io/api/1/latest";
const NEWS_DATA_FALLBACK_URL = "https://newsdata.io/api/1/news";
const NEWS_API_KEY = process.env.EXPO_PUBLIC_NEWSDATA_API_KEY;

function createSummaryParts(article) {
  const description = article.description || article.content || "This story is gaining attention across business and tech circles right now.";
  const partOne = `${description}`.slice(0, 165);
  const partTwo =
    "People are watching this update because it may affect markets, product plans, and how fast companies adopt new tech.";
  const partThree =
    "Layman will keep this simple: if more trusted outlets confirm the trend, it usually means bigger changes are coming soon.";

  return [partOne, partTwo, partThree];
}

function normalizeTitle(title) {
  if (!title) return "Big tech update in simple words";
  return title.length > 52 ? `${title.slice(0, 49).trimEnd()}...` : title;
}

function normalizeArticle(article, index) {
  return {
    id: article.article_id || `${Date.now()}-${index}`,
    title: normalizeTitle(article.title),
    image:
      article.image_url ||
      "https://images.unsplash.com/photo-1495020689067-958852a7765e?auto=format&fit=crop&w=1200&q=80",
    sourceUrl: article.link || "https://newsdata.io",
    summaryParts: createSummaryParts(article),
    suggestions: [
      "Why does this story matter right now?",
      "How could this affect regular users?",
      "What should I watch next about this?",
    ],
  };
}

async function requestNews(params) {
  if (!NEWS_API_KEY) {
    return { articles: MOCK_ARTICLES, error: "Missing EXPO_PUBLIC_NEWSDATA_API_KEY in .env" };
  }

  const buildUrl = (baseUrl) => {
    const searchParams = new URLSearchParams({ apikey: NEWS_API_KEY });
    Object.entries(params).forEach(([key, value]) => {
      if (value) {
        searchParams.append(key, value);
      }
    });
    return `${baseUrl}?${searchParams.toString()}`;
  };

  try {
    const [primaryResponse, fallbackResponse] = await Promise.all([
      fetch(buildUrl(NEWS_DATA_BASE_URL)),
      fetch(buildUrl(NEWS_DATA_FALLBACK_URL)),
    ]);
    const primaryPayload = primaryResponse.ok ? await primaryResponse.json() : {};
    const fallbackPayload = fallbackResponse.ok ? await fallbackResponse.json() : {};
    const primaryResults = Array.isArray(primaryPayload.results) ? primaryPayload.results : [];
    const fallbackResults = Array.isArray(fallbackPayload.results) ? fallbackPayload.results : [];
    const rawResults = primaryResults.length ? primaryResults : fallbackResults;
    const normalized = rawResults.map(normalizeArticle).filter((item) => !!item.title);
    return { articles: normalized, error: "" };
  } catch (error) {
    return { articles: MOCK_ARTICLES, error: error.message || "Failed to fetch news" };
  }
}

async function requestRawNews(params) {
  if (!NEWS_API_KEY) {
    return { results: [], error: "Missing EXPO_PUBLIC_NEWSDATA_API_KEY in .env" };
  }

  const searchParams = new URLSearchParams({ apikey: NEWS_API_KEY });
  Object.entries(params).forEach(([key, value]) => {
    if (value) searchParams.append(key, value);
  });

  try {
    const response = await fetch(`${NEWS_DATA_BASE_URL}?${searchParams.toString()}`);
    if (!response.ok) {
      throw new Error(`NewsData request failed with ${response.status}`);
    }

    const payload = await response.json();
    return { results: Array.isArray(payload.results) ? payload.results : [], error: "" };
  } catch (error) {
    return { results: [], error: error.message || "Failed to fetch suggestions" };
  }
}

export async function fetchLatestNews() {
  return requestNews({
    language: "en",
    category: "business,technology",
    q: "startup OR business OR tech",
  });
}

export async function searchNews(query) {
  return requestNews({
    language: "en",
    q: query,
  });
}

export async function fetchSearchSuggestions(query) {
  const normalizedQuery = query.trim();
  if (!normalizedQuery || normalizedQuery.length < 2) {
    return { suggestions: [], error: "" };
  }

  const { results, error } = await requestRawNews({
    language: "en",
    q: normalizedQuery,
  });

  const headlineSuggestions = results
    .map((item, index) => ({
      id: `headline-${item.article_id || index}`,
      label: normalizeTitle(item.title),
      type: "headline",
      query: item.title || normalizedQuery,
    }))
    .filter((item) => !!item.label);

  const keywordSuggestions = results
    .flatMap((item) => (Array.isArray(item.keywords) ? item.keywords : []))
    .filter((keyword) => typeof keyword === "string" && keyword.length > 2)
    .slice(0, 6)
    .map((keyword, index) => ({
      id: `keyword-${index}-${keyword}`,
      label: keyword,
      type: "keyword",
      query: keyword,
    }));

  const unique = [...headlineSuggestions, ...keywordSuggestions].filter(
    (item, index, array) =>
      index === array.findIndex((check) => check.label.toLowerCase() === item.label.toLowerCase()),
  );

  return { suggestions: unique.slice(0, 8), error };
}
