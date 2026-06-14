import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

import { NewsItem } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

interface NewsCardProps {
  item: NewsItem;
  compact?: boolean;
  featured?: boolean;
}

export default function NewsCard({ item, compact = false, featured = false }: NewsCardProps) {
  const colors = useColors();
  const router = useRouter();

  if (featured) {
    return (
      <Pressable
        style={({ pressed }) => [styles.featuredCard, { backgroundColor: item.imageColor, opacity: pressed ? 0.9 : 1 }]}
        onPress={() => router.push(`/article/${item.id}`)}
      >
        <View style={styles.featuredGradient}>
          <View style={styles.featuredMeta}>
            <Text style={styles.featuredSource}>{item.source}</Text>
            <Text style={styles.featuredTime}>{item.timestamp}</Text>
          </View>
          <Text style={styles.featuredTitle} numberOfLines={3}>{item.title}</Text>
          {item.aiSummary && (
            <View style={styles.aiBadge}>
              <Feather name="zap" size={11} color="#C9A84C" />
              <Text style={styles.aiText}>AI Summary</Text>
            </View>
          )}
        </View>
      </Pressable>
    );
  }

  if (compact) {
    return (
      <Pressable
        style={({ pressed }) => [styles.compactCard, { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.85 : 1 }]}
        onPress={() => router.push(`/article/${item.id}`)}
      >
        <View style={[styles.compactImage, { backgroundColor: item.imageColor }]}>
          {item.imageUrl ? (
            <Image source={{ uri: item.imageUrl }} style={StyleSheet.absoluteFillObject} resizeMode="cover" />
          ) : (
            <Feather name="image" size={18} color="#ffffff40" />
          )}
        </View>
        <View style={styles.compactContent}>
          <Text style={[styles.compactTitle, { color: colors.foreground }]} numberOfLines={2}>{item.title}</Text>
          <View style={styles.compactMeta}>
            <Text style={[styles.compactSource, { color: colors.mutedForeground }]}>{item.source}</Text>
            <Text style={[styles.compactDot, { color: colors.mutedForeground }]}>·</Text>
            <Text style={[styles.compactTime, { color: colors.mutedForeground }]}>{item.timestamp}</Text>
            {item.aiSummary && (
              <>
                <Text style={[styles.compactDot, { color: colors.mutedForeground }]}>·</Text>
                <View style={styles.aiBadgeSmall}>
                  <Feather name="zap" size={9} color="#C9A84C" />
                  <Text style={styles.aiTextSmall}>AI</Text>
                </View>
              </>
            )}
          </View>
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable
      style={({ pressed }) => [styles.card, { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.85 : 1 }]}
      onPress={() => router.push(`/article/${item.id}`)}
    >
      <View style={[styles.cardImage, { backgroundColor: item.imageColor }]}>
        <Feather name="image" size={24} color="#ffffff30" />
      </View>
      <View style={styles.cardContent}>
        <Text style={[styles.cardTitle, { color: colors.foreground }]} numberOfLines={3}>{item.title}</Text>
        <View style={styles.cardMeta}>
          <Text style={[styles.cardSource, { color: colors.mutedForeground }]}>{item.source}</Text>
          <Text style={[styles.cardTime, { color: colors.mutedForeground }]}>{item.timestamp}</Text>
        </View>
        <View style={styles.tagRow}>
          {item.tags.map((tag) => (
            <View key={tag} style={[styles.tag, { backgroundColor: colors.muted }]}>
              <Text style={[styles.tagText, { color: colors.mutedForeground }]}>{tag}</Text>
            </View>
          ))}
          {item.aiSummary && (
            <View style={[styles.tag, { backgroundColor: "#C9A84C20" }]}>
              <Feather name="zap" size={10} color="#C9A84C" />
              <Text style={styles.aiTagText}>AI Summary</Text>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 10,
  },
  cardImage: {
    height: 140,
    alignItems: "center",
    justifyContent: "center",
  },
  cardContent: {
    padding: 14,
    gap: 8,
  },
  cardTitle: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    lineHeight: 22,
  },
  cardMeta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardSource: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  cardTime: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  tagRow: {
    flexDirection: "row",
    gap: 6,
    flexWrap: "wrap",
  },
  tag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  tagText: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
  },
  aiTagText: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    color: "#C9A84C",
  },
  featuredCard: {
    borderRadius: 16,
    overflow: "hidden",
    height: 200,
    width: 280,
    marginRight: 12,
  },
  featuredGradient: {
    flex: 1,
    backgroundColor: "#00000060",
    padding: 16,
    justifyContent: "flex-end",
    gap: 8,
  },
  featuredMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  featuredSource: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    color: "#ffffffaa",
  },
  featuredTime: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: "#ffffffaa",
  },
  featuredTitle: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
    lineHeight: 22,
  },
  aiBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-start",
    backgroundColor: "#C9A84C20",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  aiText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: "#C9A84C",
  },
  compactCard: {
    flexDirection: "row",
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 8,
  },
  compactImage: {
    width: 80,
    alignItems: "center",
    justifyContent: "center",
  },
  compactContent: {
    flex: 1,
    padding: 12,
    gap: 6,
  },
  compactTitle: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    lineHeight: 18,
  },
  compactMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    flexWrap: "wrap",
  },
  compactSource: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
  },
  compactDot: {
    fontSize: 11,
  },
  compactTime: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  aiBadgeSmall: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  aiTextSmall: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    color: "#C9A84C",
  },
});
