import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import FlagImage from "@/components/FlagImage";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import { SquadPlayer, useSquad } from "@/hooks/useSquad";

const TEAM_TABS = ["Squad", "Stats", "History"];

const POSITION_ORDER: Record<string, number> = {
  Goalkeeper: 0,
  Defender: 1,
  Midfielder: 2,
  Forward: 3,
  Unknown: 4,
};

const POS_COLOR: Record<string, string> = {
  Goalkeeper: "#F59E0B",
  Defender: "#3B82F6",
  Midfielder: "#10B981",
  Forward: "#EF4444",
};

const HISTORY: Record<string, { year: number; stage: string }[]> = {
  bra: [{ year: 2022, stage: "Quarter-Finals" }, { year: 2018, stage: "Quarter-Finals" }, { year: 2014, stage: "4th Place" }, { year: 2010, stage: "Quarter-Finals" }, { year: 2006, stage: "Quarter-Finals" }, { year: 2002, stage: "Champions" }],
  arg: [{ year: 2022, stage: "Champions" }, { year: 2018, stage: "Round of 16" }, { year: 2014, stage: "Runners-Up" }, { year: 2010, stage: "Quarter-Finals" }, { year: 2006, stage: "Quarter-Finals" }, { year: 1986, stage: "Champions" }],
  fra: [{ year: 2022, stage: "Runners-Up" }, { year: 2018, stage: "Champions" }, { year: 2014, stage: "Quarter-Finals" }, { year: 2010, stage: "Group Stage" }, { year: 2006, stage: "Runners-Up" }, { year: 1998, stage: "Champions" }],
  esp: [{ year: 2022, stage: "Quarter-Finals" }, { year: 2018, stage: "Round of 16" }, { year: 2014, stage: "Group Stage" }, { year: 2010, stage: "Champions" }, { year: 2006, stage: "Round of 16" }],
  ger: [{ year: 2022, stage: "Group Stage" }, { year: 2018, stage: "Group Stage" }, { year: 2014, stage: "Champions" }, { year: 2010, stage: "3rd Place" }, { year: 2006, stage: "3rd Place" }],
  eng: [{ year: 2022, stage: "Quarter-Finals" }, { year: 2018, stage: "4th Place" }, { year: 2014, stage: "Group Stage" }, { year: 2010, stage: "Round of 16" }, { year: 2006, stage: "Quarter-Finals" }],
  por: [{ year: 2022, stage: "Quarter-Finals" }, { year: 2018, stage: "Round of 16" }, { year: 2016, stage: "Champion (UEFA)" }, { year: 2010, stage: "Round of 16" }, { year: 2006, stage: "4th Place" }],
  ned: [{ year: 2022, stage: "Quarter-Finals" }, { year: 2014, stage: "3rd Place" }, { year: 2010, stage: "Runners-Up" }, { year: 2006, stage: "Round of 16" }],
};

function SquadSection({
  tla,
  teamColor,
  teamTextColor,
  router,
}: {
  tla: string;
  teamColor: string;
  teamTextColor: string;
  router: ReturnType<typeof useRouter>;
}) {
  const colors = useColors();
  const { squad, loading, error } = useSquad(tla);
  const [posFilter, setPosFilter] = useState("All");

  if (loading) {
    return (
      <View style={styles.squadLoading}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.squadLoadingText, { color: colors.mutedForeground }]}>
          Loading squad from football-data.org…
        </Text>
      </View>
    );
  }

  if (error || !squad) {
    return (
      <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Feather name="wifi-off" size={28} color={colors.mutedForeground} />
        <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
          Squad Unavailable
        </Text>
        <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
          {error ?? "Squad data not available for this team."}
        </Text>
      </View>
    );
  }

  const positions = ["All", ...Array.from(
    new Set(squad.players.map((p) => p.position).filter((p) => p !== "Unknown"))
  ).sort((a, b) => (POSITION_ORDER[a] ?? 9) - (POSITION_ORDER[b] ?? 9))];

  const visible = posFilter === "All"
    ? squad.players
    : squad.players.filter((p) => p.position === posFilter);

  return (
    <View style={styles.squadSection}>
      {/* Position filter chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.posChipsRow}
      >
        {positions.map((pos) => {
          const isActive = pos === posFilter;
          const dotColor = pos !== "All" ? (POS_COLOR[pos] ?? colors.primary) : colors.primary;
          return (
            <Pressable
              key={pos}
              style={[
                styles.posChip,
                {
                  backgroundColor: isActive ? colors.primary : colors.muted,
                  borderColor: isActive ? colors.primary : colors.border,
                },
              ]}
              onPress={() => setPosFilter(pos)}
            >
              {pos !== "All" && (
                <View style={[styles.posDot, { backgroundColor: isActive ? colors.primaryForeground : dotColor }]} />
              )}
              <Text
                style={[
                  styles.posChipText,
                  { color: isActive ? colors.primaryForeground : colors.mutedForeground },
                ]}
              >
                {pos}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Player count */}
      <Text style={[styles.playerCount, { color: colors.mutedForeground }]}>
        {visible.length} player{visible.length !== 1 ? "s" : ""}
        {squad.crest ? " · via football-data.org" : ""}
      </Text>

      {/* Player list */}
      {visible.map((player: SquadPlayer) => (
        <View
          key={player.id}
          style={[styles.playerRow, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <View style={[styles.shirtBadge, { backgroundColor: teamColor }]}>
            <Text style={[styles.shirtNum, { color: teamTextColor }]}>
              {player.shirtNumber ?? "—"}
            </Text>
          </View>
          <View style={styles.playerInfo}>
            <Text style={[styles.playerName, { color: colors.foreground }]}>
              {player.name}
            </Text>
            <Text style={[styles.playerMeta, { color: colors.mutedForeground }]}>
              {player.nationality ?? ""}
              {player.age != null ? ` · Age ${player.age}` : ""}
            </Text>
          </View>
          <View style={[styles.posBadge, { backgroundColor: (POS_COLOR[player.position] ?? colors.muted) + "25" }]}>
            <Text style={[styles.posBadgeText, { color: POS_COLOR[player.position] ?? colors.mutedForeground }]}>
              {player.position === "Goalkeeper" ? "GK"
                : player.position === "Defender" ? "DEF"
                : player.position === "Midfielder" ? "MID"
                : player.position === "Forward" ? "FWD"
                : player.position.slice(0, 3).toUpperCase()}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

export default function TeamDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { teams } = useApp();
  const [activeTab, setActiveTab] = useState(0);

  const team = teams.find((t) => t.id === id);
  const history = HISTORY[id ?? ""] ?? [];

  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : insets.bottom;

  if (!team) {
    return (
      <View style={[styles.root, { backgroundColor: colors.background, paddingTop: topPad }]}>
        <Pressable style={styles.backRow} onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.notFound, { color: colors.mutedForeground }]}>Team not found</Text>
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Hero */}
      <View style={[styles.hero, { backgroundColor: team.color, paddingTop: topPad + 8 }]}>
        <Pressable style={styles.backRow} onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color={team.textColor} />
        </Pressable>
        <View style={styles.heroContent}>
          <FlagImage iso2={team.flag} size={80} style={{ borderRadius: 8 }} />
          <Text style={[styles.heroName, { color: team.textColor }]}>{team.name}</Text>
          <Text style={[styles.heroMeta, { color: team.textColor + "cc" }]}>
            Group {team.group} · FIFA Rank #{team.rank}
          </Text>
        </View>
      </View>

      {/* Quick Stats */}
      <View style={[styles.quickStats, { backgroundColor: colors.card, borderColor: colors.border }]}>
        {[
          { label: "World Cups", value: team.wonWorldCups },
          { label: "Points", value: team.points },
          { label: "Goals For", value: team.goalsFor },
          { label: "Played", value: team.played },
        ].map((s, i) => (
          <View
            key={s.label}
            style={[styles.quickStat, i < 3 && { borderRightColor: colors.border, borderRightWidth: 1 }]}
          >
            <Text style={[styles.quickStatValue, { color: colors.primary }]}>{s.value}</Text>
            <Text style={[styles.quickStatLabel, { color: colors.mutedForeground }]}>{s.label}</Text>
          </View>
        ))}
      </View>

      {/* Tabs */}
      <View style={[styles.tabBar, { borderBottomColor: colors.border }]}>
        {TEAM_TABS.map((tab, i) => (
          <Pressable key={tab} style={styles.tab} onPress={() => setActiveTab(i)}>
            <Text style={[styles.tabText, { color: activeTab === i ? colors.primary : colors.mutedForeground }]}>
              {tab}
            </Text>
            {activeTab === i && (
              <View style={[styles.tabIndicator, { backgroundColor: colors.primary }]} />
            )}
          </Pressable>
        ))}
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: bottomPad + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* SQUAD — real data from football-data.org */}
        {activeTab === 0 && (
          <SquadSection
            tla={team.code}
            teamColor={team.color}
            teamTextColor={team.textColor}
            router={router}
          />
        )}

        {/* STATS */}
        {activeTab === 1 && (
          <View style={[styles.statsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {[
              { label: "Matches Played", value: team.played },
              { label: "Wins", value: team.won },
              { label: "Draws", value: team.drawn },
              { label: "Losses", value: team.lost },
              { label: "Goals Scored", value: team.goalsFor },
              { label: "Goals Conceded", value: team.goalsAgainst },
              { label: "Points", value: team.points },
            ].map((s, i, arr) => (
              <View
                key={s.label}
                style={[
                  styles.statRow,
                  i < arr.length - 1 && { borderBottomColor: colors.border, borderBottomWidth: 1 },
                ]}
              >
                <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{s.label}</Text>
                <Text style={[styles.statValue, { color: colors.foreground }]}>{s.value}</Text>
              </View>
            ))}
          </View>
        )}

        {/* HISTORY */}
        {activeTab === 2 && (
          <View style={styles.section}>
            {history.length > 0 ? (
              history.map((h) => (
                <View
                  key={h.year}
                  style={[styles.historyRow, { backgroundColor: colors.card, borderColor: colors.border }]}
                >
                  <View style={[styles.historyYear, { backgroundColor: team.color }]}>
                    <Text style={[styles.historyYearText, { color: team.textColor }]}>{h.year}</Text>
                  </View>
                  <Text style={[styles.historyStage, { color: colors.foreground }]}>{h.stage}</Text>
                  {h.stage === "Champions" && (
                    <Feather name="award" size={16} color={colors.primary} />
                  )}
                </View>
              ))
            ) : (
              <View style={styles.empty}>
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                  No history data available
                </Text>
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  hero: { paddingHorizontal: 16, paddingBottom: 24 },
  backRow: { marginBottom: 12 },
  heroContent: { alignItems: "center", gap: 8 },
  heroName: { fontSize: 24, fontFamily: "Inter_700Bold" },
  heroMeta: { fontSize: 13, fontFamily: "Inter_500Medium" },
  quickStats: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#252D42",
  },
  quickStat: { flex: 1, alignItems: "center", paddingVertical: 14, gap: 3 },
  quickStatValue: { fontSize: 22, fontFamily: "Inter_700Bold" },
  quickStatLabel: { fontSize: 10, fontFamily: "Inter_500Medium" },
  tabBar: { flexDirection: "row", borderBottomWidth: 1 },
  tab: { flex: 1, alignItems: "center", paddingVertical: 13, position: "relative" },
  tabText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  tabIndicator: {
    position: "absolute",
    bottom: 0,
    left: "20%",
    right: "20%",
    height: 2,
    borderRadius: 2,
  },
  content: { paddingHorizontal: 16, paddingTop: 12 },
  squadSection: { gap: 8 },
  squadLoading: { alignItems: "center", paddingTop: 60, gap: 16 },
  squadLoadingText: { fontSize: 13, fontFamily: "Inter_400Regular" },
  posChipsRow: { flexDirection: "row", gap: 8, paddingBottom: 4, paddingTop: 4 },
  posChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  posDot: { width: 7, height: 7, borderRadius: 4 },
  posChipText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  playerCount: { fontSize: 11, fontFamily: "Inter_400Regular", paddingBottom: 4 },
  playerRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
  },
  shirtBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  shirtNum: { fontSize: 13, fontFamily: "Inter_700Bold" },
  playerInfo: { flex: 1, gap: 2 },
  playerName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  playerMeta: { fontSize: 12, fontFamily: "Inter_400Regular" },
  posBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  posBadgeText: { fontSize: 11, fontFamily: "Inter_700Bold" },
  emptyCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 32,
    alignItems: "center",
    gap: 12,
    marginTop: 16,
  },
  emptyTitle: { fontSize: 16, fontFamily: "Inter_700Bold" },
  emptyText: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center" },
  section: { gap: 8 },
  statsCard: { borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  statRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  statLabel: { fontSize: 14, fontFamily: "Inter_500Medium" },
  statValue: { fontSize: 16, fontFamily: "Inter_700Bold" },
  historyRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  historyYear: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  historyYearText: { fontSize: 13, fontFamily: "Inter_700Bold" },
  historyStage: { flex: 1, fontSize: 14, fontFamily: "Inter_600SemiBold" },
  empty: { alignItems: "center", paddingVertical: 40, gap: 12 },
  notFound: { textAlign: "center", marginTop: 40, fontSize: 16 },
});
