import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useRef, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { apiUrl } from "@/lib/api";
import { useColors } from "@/hooks/useColors";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const SUGGESTED = [
  "Who won the last World Cup?",
  "Top scorers this tournament?",
  "When does Brazil play next?",
  "Messi vs Ronaldo stats?",
  "How many teams in 2026?",
  "Best World Cup goals ever?",
];

const isWeb = Platform.OS === "web";
// Tab bar inner height (49px native, 84px web — includes safe area on web)
const INNER_TAB_BAR_HEIGHT = isWeb ? 84 : 49;

export default function AIScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const flatRef = useRef<FlatList>(null);

  const topPad = isWeb ? 67 : insets.top;
  // Total bottom padding must clear: safe-area-bottom + tab-bar-inner + breathing room
  const inputBottomPad = insets.bottom + INNER_TAB_BAR_HEIGHT + 8;
  // KAV offset: how far the view's bottom is from the window bottom (tab bar + safe area)
  const kavOffset = insets.bottom + INNER_TAB_BAR_HEIGHT;

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isTyping) return;

    const userMsg: Message = { id: Date.now().toString(), role: "user", content: trimmed };
    setMessages((prev) => [userMsg, ...prev]);
    setInput("");
    setIsTyping(true);

    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }

    try {
      const history = [...messages].reverse().map(({ role, content }) => ({ role, content }));
      const apiMessages = [...history, { role: "user" as const, content: trimmed }];

      const res = await fetch(apiUrl("/api/ai/chat"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages }),
      });

      const data = (await res.json()) as { content?: string; error?: string };
      const content = data.content ?? "Sorry, I couldn't get a response. Please try again.";

      setMessages((prev) => [
        { id: (Date.now() + 1).toString(), role: "assistant", content },
        ...prev,
      ]);
    } catch {
      setMessages((prev) => [
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: "Connection error. Please check your internet and try again.",
        },
        ...prev,
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isUser = item.role === "user";
    return (
      <View style={[styles.msgRow, isUser && styles.msgRowUser]}>
        {!isUser && (
          <View style={[styles.aiAvatar, { backgroundColor: colors.primary }]}>
            <Feather name="zap" size={13} color={colors.primaryForeground} />
          </View>
        )}
        <View
          style={[
            styles.bubble,
            isUser
              ? [styles.userBubble, { backgroundColor: colors.primary }]
              : [styles.aiBubble, { backgroundColor: colors.card, borderColor: colors.border }],
          ]}
        >
          <Text style={[styles.bubbleText, { color: isUser ? colors.primaryForeground : colors.foreground }]}>
            {item.content}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={kavOffset}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 12, borderBottomColor: colors.border }]}>
        <View style={[styles.aiIconLarge, { backgroundColor: colors.primary }]}>
          <Feather name="zap" size={20} color={colors.primaryForeground} />
        </View>
        <View>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>World Cup AI</Text>
          <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>
            Powered by Groq · Live data
          </Text>
        </View>
      </View>

      {/* Messages */}
      <FlatList
        ref={flatRef}
        data={messages}
        keyExtractor={(m) => m.id}
        renderItem={renderMessage}
        inverted
        style={styles.list}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>Ask me anything about</Text>
            <Text style={[styles.emptyTitle, { color: colors.primary }]}>World Cup 2026</Text>
            <Text style={[styles.emptySubtitle, { color: colors.mutedForeground }]}>
              Live scores · Schedules · Teams · Players · History
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.suggestedRow}>
              {SUGGESTED.map((s) => (
                <Pressable
                  key={s}
                  style={[styles.chip, { backgroundColor: colors.card, borderColor: colors.border }]}
                  onPress={() => sendMessage(s)}
                >
                  <Text style={[styles.chipText, { color: colors.foreground }]}>{s}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        }
        ListHeaderComponent={
          isTyping ? (
            <View style={styles.typingRow}>
              <View style={[styles.aiAvatar, { backgroundColor: colors.primary }]}>
                <Feather name="zap" size={13} color={colors.primaryForeground} />
              </View>
              <View style={[styles.typingBubble, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.typingDots, { color: colors.mutedForeground }]}>● ● ●</Text>
              </View>
            </View>
          ) : null
        }
      />

      {/* Input bar — sits above the tab bar */}
      <View
        style={[
          styles.inputBar,
          {
            borderTopColor: colors.border,
            backgroundColor: colors.background,
            paddingBottom: inputBottomPad,
          },
        ]}
      >
        <TextInput
          style={[
            styles.textInput,
            { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground },
          ]}
          placeholder="Ask about scores, teams, history..."
          placeholderTextColor={colors.mutedForeground}
          value={input}
          onChangeText={setInput}
          onSubmitEditing={() => sendMessage(input)}
          returnKeyType="send"
          multiline
          maxLength={500}
        />
        <Pressable
          style={[styles.sendBtn, { backgroundColor: input.trim() && !isTyping ? colors.primary : colors.muted }]}
          onPress={() => sendMessage(input)}
          disabled={!input.trim() || isTyping}
        >
          <Feather name="send" size={18} color={input.trim() && !isTyping ? colors.primaryForeground : colors.mutedForeground} />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: "row", alignItems: "center", gap: 12,
    paddingHorizontal: 16, paddingBottom: 14, borderBottomWidth: 1,
  },
  aiIconLarge: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  headerSub: { fontSize: 12, fontFamily: "Inter_400Regular" },
  list: { flex: 1 },
  listContent: { paddingHorizontal: 16, paddingVertical: 16, gap: 16, flexGrow: 1 },
  msgRow: { flexDirection: "row", alignItems: "flex-end", gap: 8 },
  msgRowUser: { justifyContent: "flex-end" },
  aiAvatar: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  bubble: { maxWidth: "80%", borderRadius: 16, padding: 12, borderWidth: 1 },
  userBubble: { borderRadius: 16, borderBottomRightRadius: 4, borderWidth: 0 },
  aiBubble: { borderBottomLeftRadius: 4 },
  bubbleText: { fontSize: 15, fontFamily: "Inter_400Regular", lineHeight: 22 },
  typingRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 },
  typingBubble: { borderRadius: 16, borderBottomLeftRadius: 4, padding: 12, borderWidth: 1 },
  typingDots: { fontSize: 14, letterSpacing: 4 },
  emptyContainer: { flex: 1, alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 48 },
  emptyTitle: { fontSize: 22, fontFamily: "Inter_700Bold" },
  emptySubtitle: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 4, marginBottom: 24, textAlign: "center" },
  suggestedRow: { gap: 8, paddingHorizontal: 4 },
  chip: { borderRadius: 20, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 8 },
  chipText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  inputBar: {
    flexDirection: "row", alignItems: "flex-end", gap: 10,
    paddingHorizontal: 16, paddingTop: 10, borderTopWidth: 1,
  },
  textInput: {
    flex: 1, borderRadius: 22, borderWidth: 1,
    paddingHorizontal: 16, paddingVertical: 10,
    fontSize: 15, fontFamily: "Inter_400Regular", maxHeight: 120,
  },
  sendBtn: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", flexShrink: 0 },
});
