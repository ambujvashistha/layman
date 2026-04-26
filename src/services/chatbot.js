const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_API_KEY = process.env.EXPO_PUBLIC_GROQ_API_KEY;
const GROQ_MODEL = "llama-3.1-8b-instant";

export async function askLaymanWithGroq({ article, question, conversation }) {
  if (!GROQ_API_KEY) {
    return {
      answer: "I need the Groq API key in env before I can answer this.",
      error: "Missing EXPO_PUBLIC_GROQ_API_KEY in .env",
    };
  }

  const context = [
    `Headline: ${article?.title || "Unknown article"}`,
    `Summary 1: ${article?.summaryParts?.[0] || ""}`,
    `Summary 2: ${article?.summaryParts?.[1] || ""}`,
    `Summary 3: ${article?.summaryParts?.[2] || ""}`,
  ].join("\n");

  const history = (conversation || []).slice(-4).map((message) => ({
    role: message.role === "user" ? "user" : "assistant",
    content: message.text,
  }));

  const body = {
    model: GROQ_MODEL,
    temperature: 0.35,
    max_tokens: 140,
    messages: [
      {
        role: "system",
        content:
          "You are Layman, a simple business and tech explainer. Answer in 1-2 short sentences, casual tone, easy words, and stay contextual to the provided article.",
      },
      {
        role: "system",
        content: `Article context:\n${context}`,
      },
      ...history,
      {
        role: "user",
        content: question,
      },
    ],
  };

  try {
    const response = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      throw new Error(`Groq request failed with ${response.status}`);
    }

    const payload = await response.json();
    const text = payload?.choices?.[0]?.message?.content?.trim();
    return { answer: text || "I could not generate a clean answer yet.", error: "" };
  } catch (error) {
    return {
      answer: "I hit a small issue reaching AI right now. Please try again in a moment.",
      error: error.message || "Failed to fetch Groq response",
    };
  }
}
