import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Image,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

export default function ArticleScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { news } = useApp();
  const [imgError, setImgError] = useState(false);

  const article = news.find((n) => n.id === id);

  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : insets.bottom;

  if (!article) {
    return (
      <View style={[styles.root, { backgroundColor: colors.background }]}>
        <Pressable
          style={[styles.backBtn, { paddingTop: topPad + 8 }]}
          onPress={() => router.back()}
        >
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.notFound, { color: colors.mutedForeground }]}>
          Article not found
        </Text>
      </View>
    );
  }

  const showImage = !!(article.imageUrl && !imgError);

  const openOriginal = () => {
    if (article.url) Linking.openURL(article.url);
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: bottomPad + 32 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Hero ── */}
        <View style={[styles.hero, { backgroundColor: article.imageColor }]}>
          {showImage && (
            <Image
              source={{ uri: article.imageUrl! }}
              style={StyleSheet.absoluteFillObject}
              resizeMode="cover"
              onError={() => setImgError(true)}
            />
          )}
          <View style={[styles.heroOverlay, { paddingTop: topPad + 8 }]}>
            <Pressable style={styles.backCircle} onPress={() => router.back()}>
              <Feather name="arrow-left" size={20} color="#FFFFFF" />
            </Pressable>
          </View>
          <View style={styles.sourceBadge}>
            <Text style={styles.sourceBadgeText}>{article.source}</Text>
          </View>
        </View>

        <View style={styles.articleBody}>
          {/* ── Meta ── */}
          <View style={styles.meta}>
            <Text style={[styles.source, { color: colors.primary }]}>
              {article.source}
            </Text>
            <Text style={[styles.dot, { color: colors.mutedForeground }]}>·</Text>
            <Text style={[styles.timestamp, { color: colors.mutedForeground }]}>
              {article.timestamp}
            </Text>
            <Text style={[styles.dot, { color: colors.mutedForeground }]}>·</Text>
            <Feather name="clock" size={12} color={colors.mutedForeground} />
            <Text style={[styles.timestamp, { color: colors.mutedForeground }]}>
              {article.readingTime}
            </Text>
          </View>

          {/* ── Title ── */}
          <Text style={[styles.headline, { color: colors.foreground }]}>
            {article.title}
          </Text>

          {/* ── Tags ── */}
          <View style={styles.tagRow}>
            {article.tags.map((tag) => (
              <View key={tag} style={[styles.tag, { backgroundColor: colors.muted }]}>
                <Text style={[styles.tagText, { color: colors.mutedForeground }]}>
                  {tag}
                </Text>
              </View>
            ))}
          </View>

          {/* ── Key Points ── */}
          {article.summary.length > 0 && (
            <View
              style={[
                styles.summaryCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View style={styles.summaryHeader}>
                <Feather name="list" size={14} color={colors.primary} />
                <Text style={[styles.summaryTitle, { color: colors.primary }]}>
                  Key Points
                </Text>
              </View>
              {article.summary.map((point, i) => (
                <View key={i} style={styles.bulletRow}>
                  <View style={[styles.bullet, { backgroundColor: colors.primary }]} />
                  <Text style={[styles.bulletText, { color: colors.foreground }]}>
                    {point}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* ── Body ── */}
          <Text style={[styles.body, { color: colors.foreground }]}>
            {article.content}
          </Text>

          {/* ── Read full article button ── */}
          {article.url && (
            <Pressable
              style={({ pressed }) => [
                styles.readFullBtn,
                { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
              ]}
              onPress={openOriginal}
            >
              <Feather name="external-link" size={15} color={colors.primaryForeground} />
              <Text style={[styles.readFullText, { color: colors.primaryForeground }]}>
                Read Full Article
              </Text>
            </Pressable>
          )}

          {/* ── Actions ── */}
          <View style={[styles.actionRow, { borderTopColor: colors.border }]}>
            <Pressable
              style={({ pressed }) => [
                styles.actionBtn,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
              onPress={openOriginal}
            >
              <Feather name="share-2" size={16} color={colors.foreground} />
              <Text style={[styles.actionBtnText, { color: colors.foreground }]}>Share</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [
                styles.actionBtn,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Feather name="bookmark" size={16} color={colors.foreground} />
              <Text style={[styles.actionBtnText, { color: colors.foreground }]}>Save</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: {},

  hero: { height: 280, position: "relative", overflow: "hidden" },
  heroOverlay: {
    position: "absolute",
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: "#00000050",
    padding: 16,
  },
  backCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#00000070",
    alignItems: "center",
    justifyContent: "center",
  },
  sourceBadge: {
    position: "absolute",
    bottom: 14,
    left: 16,
    backgroundColor: "#000000aa",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  sourceBadgeText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },

  articleBody: { padding: 20, gap: 16 },
  backBtn: { paddingHorizontal: 16, paddingBottom: 8 },
  notFound: { textAlign: "center", marginTop: 40, fontSize: 16 },

  meta: { flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" },
  source: { fontSize: 13, fontFamily: "Inter_700Bold" },
  dot: { fontSize: 13 },
  timestamp: { fontSize: 12, fontFamily: "Inter_400Regular" },

  headline: { fontSize: 22, fontFamily: "Inter_700Bold", lineHeight: 30 },

  tagRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  tag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  tagText: { fontSize: 12, fontFamily: "Inter_500Medium" },

  summaryCard: { borderRadius: 14, borderWidth: 1, padding: 16, gap: 10 },
  summaryHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  summaryTitle: { fontSize: 13, fontFamily: "Inter_700Bold" },
  bulletRow: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  bullet: { width: 6, height: 6, borderRadius: 3, marginTop: 7, flexShrink: 0 },
  bulletText: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 21 },

  body: { fontSize: 15, fontFamily: "Inter_400Regular", lineHeight: 26 },

  readFullBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
  },
  readFullText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },

  actionRow: { flexDirection: "row", gap: 12, borderTopWidth: 1, paddingTop: 16 },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  actionBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
});
