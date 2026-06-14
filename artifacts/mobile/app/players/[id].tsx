import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Image,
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

export default function PlayerDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { players } = useApp();
  const [imgError, setImgError] = useState(false);

  const player = players.find((p) => p.id === id);

  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : insets.bottom;

  if (!player) {
    return (
      <View style={[styles.root, { backgroundColor: colors.background, paddingTop: topPad }]}>
        <Pressable style={styles.backRow} onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.notFound, { color: colors.mutedForeground }]}>Player not found</Text>
      </View>
    );
  }

  const photoUri = player.photoUrl && !imgError ? player.photoUrl : null;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: bottomPad + 32 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <View style={[styles.hero, { backgroundColor: player.teamColor, paddingTop: topPad + 8 }]}>
          <Pressable style={styles.backRow} onPress={() => router.back()}>
            <Feather name="arrow-left" size={22} color={player.teamTextColor} />
          </Pressable>
          <View style={styles.heroContent}>
            {/* Player photo or jersey number fallback */}
            <View style={[styles.avatarLarge, { borderColor: player.teamTextColor + "40" }]}>
              {photoUri ? (
                <Image
                  source={{ uri: photoUri }}
                  style={styles.avatarImage}
                  resizeMode="cover"
                  onError={() => setImgError(true)}
                />
              ) : (
                <View style={[styles.avatarFallback, { backgroundColor: player.teamColor + "60" }]}>
                  <Text style={[styles.avatarNum, { color: player.teamTextColor }]}>{player.number}</Text>
                </View>
              )}
            </View>
            <Text style={[styles.heroName, { color: player.teamTextColor }]}>
              {player.firstName} {player.name.split(" ").slice(-1)[0]}
            </Text>
            <View style={styles.heroBadgeRow}>
              <View style={[styles.heroBadge, { backgroundColor: player.teamTextColor + "20" }]}>
                <Text style={[styles.heroBadgeText, { color: player.teamTextColor }]}>{player.teamCode}</Text>
              </View>
              <View style={[styles.heroBadge, { backgroundColor: player.teamTextColor + "20" }]}>
                <Text style={[styles.heroBadgeText, { color: player.teamTextColor }]}>#{player.number} · {player.position}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Career Numbers */}
        <View style={[styles.careerRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {[
            { label: "WC Goals", value: player.worldCupGoals, icon: "target" as const },
            { label: "Goals", value: player.goals, icon: "target" as const },
            { label: "Assists", value: player.assists, icon: "trending-up" as const },
            { label: "Caps", value: player.caps, icon: "shield" as const },
          ].map((s, i) => (
            <View key={s.label} style={[styles.careerStat, i < 3 && { borderRightColor: colors.border, borderRightWidth: 1 }]}>
              <Feather name={s.icon} size={14} color={colors.primary} />
              <Text style={[styles.careerVal, { color: colors.foreground }]}>{s.value}</Text>
              <Text style={[styles.careerLabel, { color: colors.mutedForeground }]}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Player Info */}
        <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Player Information</Text>
          {[
            { label: "Age", value: String(player.age) },
            { label: "Height", value: player.height },
            { label: "Club", value: player.club },
            { label: "Preferred Foot", value: player.foot },
            { label: "Position", value: player.position },
          ].map(({ label, value }, i) => (
            <View
              key={label}
              style={[styles.infoRow, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}
            >
              <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>{label}</Text>
              <Text style={[styles.infoValue, { color: colors.foreground }]}>{value}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: {},
  hero: { paddingHorizontal: 16, paddingBottom: 24 },
  backRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 16 },
  heroContent: { alignItems: "center", gap: 12 },
  avatarLarge: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 3,
    overflow: "hidden",
  },
  avatarImage: { width: "100%", height: "100%" },
  avatarFallback: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarNum: { fontSize: 36, fontFamily: "Inter_700Bold" },
  heroName: { fontSize: 24, fontFamily: "Inter_700Bold", textAlign: "center" },
  heroBadgeRow: { flexDirection: "row", gap: 8 },
  heroBadge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20 },
  heroBadgeText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  careerRow: {
    flexDirection: "row",
    borderRadius: 0,
    borderTopWidth: 1,
    borderBottomWidth: 1,
  },
  careerStat: { flex: 1, alignItems: "center", paddingVertical: 16, gap: 4 },
  careerVal: { fontSize: 22, fontFamily: "Inter_700Bold" },
  careerLabel: { fontSize: 11, fontFamily: "Inter_500Medium", textAlign: "center" },
  infoCard: {
    margin: 16,
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 0,
  },
  cardTitle: { fontSize: 16, fontFamily: "Inter_700Bold", marginBottom: 8 },
  infoRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 10 },
  infoLabel: { fontSize: 14, fontFamily: "Inter_500Medium" },
  infoValue: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  notFound: { textAlign: "center", marginTop: 60, fontSize: 16, fontFamily: "Inter_500Medium" },
});
