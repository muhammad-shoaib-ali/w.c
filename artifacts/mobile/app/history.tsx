import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";

const HISTORY = [
  { year: 2022, host: "Qatar", winner: "Argentina", runnerUp: "France", topScorer: "Mbappe (8)", attendance: "3.4M" },
  { year: 2018, host: "Russia", winner: "France", runnerUp: "Croatia", topScorer: "Mbappe, Kane (6)", attendance: "3.0M" },
  { year: 2014, host: "Brazil", winner: "Germany", runnerUp: "Argentina", topScorer: "Müller, Messi, Neymar (6)", attendance: "3.4M" },
  { year: 2010, host: "South Africa", winner: "Spain", runnerUp: "Netherlands", topScorer: "Müller (5)", attendance: "3.2M" },
  { year: 2006, host: "Germany", winner: "Italy", runnerUp: "France", topScorer: "Klose (5)", attendance: "3.4M" },
  { year: 2002, host: "Japan/South Korea", winner: "Brazil", runnerUp: "Germany", topScorer: "Ronaldo (8)", attendance: "2.7M" },
  { year: 1998, host: "France", winner: "France", runnerUp: "Brazil", topScorer: "Davor Suker (6)", attendance: "2.8M" },
  { year: 1994, host: "USA", winner: "Brazil", runnerUp: "Italy", topScorer: "Salenko, Stoichkov (6)", attendance: "3.6M" },
  { year: 1990, host: "Italy", winner: "Germany", runnerUp: "Argentina", topScorer: "Schillaci (6)", attendance: "2.5M" },
  { year: 1986, host: "Mexico", winner: "Argentina", runnerUp: "Germany", topScorer: "Lineker (6)", attendance: "2.4M" },
];

export default function HistoryScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : insets.bottom;

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingTop: topPad + 8, paddingBottom: bottomPad + 24 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.titleRow}>
        <Pressable onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.title, { color: colors.foreground }]}>World Cup History</Text>
      </View>

      <View style={[styles.totalCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Feather name="award" size={32} color={colors.primary} />
        <Text style={[styles.totalTitle, { color: colors.foreground }]}>22 Tournaments</Text>
        <Text style={[styles.totalSub, { color: colors.mutedForeground }]}>Since 1930 · 2026 marks the 23rd edition with 48 teams</Text>
      </View>

      <View style={styles.section}>
        {HISTORY.map((h) => (
          <View key={h.year} style={[styles.historyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.yearBadge, { backgroundColor: colors.primary }]}>
              <Text style={[styles.yearText, { color: colors.primaryForeground }]}>{h.year}</Text>
            </View>
            <View style={styles.cardContent}>
              <View style={styles.rowTop}>
                <Text style={[styles.hostText, { color: colors.mutedForeground }]}>{h.host}</Text>
                <Text style={[styles.attendText, { color: colors.mutedForeground }]}>{h.attendance} att.</Text>
              </View>
              <View style={styles.winnersRow}>
                <View style={styles.winnerCol}>
                  <Feather name="award" size={12} color={colors.primary} />
                  <Text style={[styles.winnerLabel, { color: colors.mutedForeground }]}>Winner</Text>
                  <Text style={[styles.winnerName, { color: colors.foreground }]}>{h.winner}</Text>
                </View>
                <View style={[styles.dividerV, { backgroundColor: colors.border }]} />
                <View style={styles.winnerCol}>
                  <Feather name="shield" size={12} color={colors.mutedForeground} />
                  <Text style={[styles.winnerLabel, { color: colors.mutedForeground }]}>Runner-Up</Text>
                  <Text style={[styles.winnerName, { color: colors.foreground }]}>{h.runnerUp}</Text>
                </View>
              </View>
              <Text style={[styles.scorerText, { color: colors.mutedForeground }]}>
                Top Scorer: {h.topScorer}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 16 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 14, marginBottom: 16 },
  title: { fontSize: 24, fontFamily: "Inter_700Bold" },
  totalCard: { borderRadius: 14, borderWidth: 1, padding: 20, alignItems: "center", gap: 8, marginBottom: 20 },
  totalTitle: { fontSize: 22, fontFamily: "Inter_700Bold" },
  totalSub: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 18 },
  section: { gap: 10 },
  historyCard: { borderRadius: 14, borderWidth: 1, padding: 14, gap: 10 },
  yearBadge: { alignSelf: "flex-start", paddingHorizontal: 12, paddingVertical: 5, borderRadius: 8 },
  yearText: { fontSize: 14, fontFamily: "Inter_700Bold" },
  cardContent: { gap: 8 },
  rowTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  hostText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  attendText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  winnersRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  winnerCol: { flex: 1, gap: 3 },
  winnerLabel: { fontSize: 11, fontFamily: "Inter_500Medium" },
  winnerName: { fontSize: 15, fontFamily: "Inter_700Bold" },
  dividerV: { width: 1, height: 40 },
  scorerText: { fontSize: 12, fontFamily: "Inter_400Regular" },
});
