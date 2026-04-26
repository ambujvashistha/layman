import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import * as Speech from "expo-speech";
import { BlurView } from "expo-blur";
import { COLORS, RADIUS, SPACING } from "../theme/theme";
import { askLaymanWithGroq } from "../services/chatbot";

export default function ChatScreen({ route, navigation }) {
  const { article } = route.params;
  const [messages, setMessages] = useState([
    { id: "1", role: "bot", text: "Hi, I'm Layman! What can I answer for you?" },
  ]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [chatError, setChatError] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);

  const sendMessage = async (text) => {
    if (!text.trim()) return;
    const trimmedText = text.trim();
    const userMessage = { id: Date.now().toString(), role: "user", text: trimmedText };
    const conversationForAPI = [...messages, userMessage];

    setIsSending(true);
    setChatError("");
    setMessages((current) => [...current, userMessage]);
    setInput("");

    const result = await askLaymanWithGroq({
      article,
      question: trimmedText,
      conversation: conversationForAPI,
    });

    const botMessage = {
      id: `${Date.now()}-bot`,
      role: "bot",
      text: result.answer,
    };

    setMessages((current) => [...current, botMessage]);
    setChatError(result.error);
    setIsSending(false);
  };

  const speakLatestBotMessage = () => {
    const latestBotMessage = [...messages].reverse().find((message) => message.role === "bot");
    if (!latestBotMessage?.text) return;

    if (isSpeaking) {
      Speech.stop();
      setIsSpeaking(false);
      return;
    }

    setIsSpeaking(true);
    Speech.speak(latestBotMessage.text, {
      language: "en-US",
      pitch: 1.0,
      rate: 0.95,
      onDone: () => setIsSpeaking(false),
      onStopped: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  return (
    <View style={styles.overlay}>
      <BlurView intensity={45} tint="light" style={StyleSheet.absoluteFill} />
      <Pressable style={styles.dismissLayer} onPress={() => navigation.goBack()} />
      <View style={styles.modalCard}>
        <View style={styles.modalHandle} />
        <Text style={styles.header}>Ask Layman</Text>
        <ScrollView contentContainerStyle={styles.messages}>
          {messages.map((message) => (
            <View key={message.id} style={[styles.bubble, message.role === "user" ? styles.userBubble : styles.botBubble]}>
              <Text style={[styles.bubbleText, message.role === "user" && styles.userBubbleText]}>{message.text}</Text>
            </View>
          ))}
          {isSending && (
            <View style={[styles.bubble, styles.botBubble, styles.loaderBubble]}>
              <ActivityIndicator size="small" color={COLORS.orangeDeep} />
              <Text style={styles.loaderText}>Layman is thinking...</Text>
            </View>
          )}
          <View style={styles.chipsRow}>
            {article.suggestions.map((item) => (
              <Pressable key={item} style={styles.chip} onPress={() => sendMessage(item)} disabled={isSending}>
                <Text style={styles.chipText}>{item}</Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
        {!!chatError && <Text style={styles.errorText}>{chatError}</Text>}
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            placeholder="Type your question..."
            placeholderTextColor={COLORS.textSecondary}
            value={input}
            onChangeText={setInput}
            editable={!isSending}
            onSubmitEditing={() => sendMessage(input)}
            returnKeyType="send"
          />
          <Pressable style={styles.iconBtn} onPress={speakLatestBotMessage}>
            <Ionicons name={isSpeaking ? "volume-high" : "mic-outline"} size={18} color={COLORS.textPrimary} />
          </Pressable>
          <Pressable style={[styles.iconBtn, styles.sendBtn, isSending && styles.sendBtnDisabled]} onPress={() => sendMessage(input)} disabled={isSending}>
            <Ionicons name="send" size={16} color={COLORS.warmWhite} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: "flex-end" },
  dismissLayer: { ...StyleSheet.absoluteFillObject },
  modalCard: {
    backgroundColor: COLORS.cream,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.lg,
    minHeight: "54%",
    maxHeight: "82%",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modalHandle: { alignSelf: "center", width: 46, height: 5, borderRadius: 3, backgroundColor: "#E6D1BE", marginBottom: 10 },
  header: { fontSize: 28, fontWeight: "800", color: COLORS.textPrimary },
  messages: { paddingTop: SPACING.md, paddingBottom: 16, gap: SPACING.sm },
  bubble: { maxWidth: "84%", borderRadius: RADIUS.card, padding: SPACING.md },
  userBubble: { alignSelf: "flex-end", backgroundColor: COLORS.orange },
  botBubble: { alignSelf: "flex-start", backgroundColor: COLORS.card },
  bubbleText: { fontSize: 15, lineHeight: 22, color: COLORS.textPrimary },
  userBubbleText: { color: COLORS.warmWhite },
  loaderBubble: { flexDirection: "row", alignItems: "center", gap: 8 },
  loaderText: { color: COLORS.textSecondary, fontSize: 13, fontWeight: "600" },
  chipsRow: { marginTop: SPACING.md, gap: SPACING.xs },
  chip: { backgroundColor: COLORS.peach, borderRadius: RADIUS.pill, paddingHorizontal: 14, paddingVertical: 10, alignSelf: "flex-start" },
  chipText: { color: COLORS.orangeDeep, fontWeight: "600" },
  errorText: { marginBottom: 8, color: "#A4472E", fontSize: 12 },
  inputRow: { marginBottom: SPACING.lg, flexDirection: "row", gap: SPACING.xs, alignItems: "center" },
  input: { flex: 1, backgroundColor: COLORS.warmWhite, borderRadius: RADIUS.pill, paddingHorizontal: 16, paddingVertical: 13 },
  iconBtn: { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center", backgroundColor: COLORS.card },
  sendBtn: { backgroundColor: COLORS.orange },
  sendBtnDisabled: { opacity: 0.6 },
});
