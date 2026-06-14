import React, { useState } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import AdBanner from "@/components/AdBanner";
import FilterChips from "@/components/FilterChips";
import MatchCard from "@/components/MatchCard";
import { Match, useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import { FlatList } from "react-native";

const FILTERS = ["All", "Live", "Upcoming", "Finished"];

export default function MatchesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { matches } = useApp();
  const [filter, setFilter] = useState("All");

  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : insets.bottom;

  const filtered: Match[] =
    filter === "All"
      ? matches
      : filter === "Live"
      ? matches.filter((m) => m.status === "live")
      : filter === "Upcoming"
      ? matches.filter((m) => m.status === "upcoming")
      : matches.filter((m) => m.status === "finished");

  const liveCount = matches.filter((m) => m.status === "live").length;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 8, backgroundColor: colors.background }]}>
        <View style={styles.headerRow}>
          <Text style={[styles.title, { color: colors.foreground }]}>Matches</Text>
          {liveCount > 0 && (
            <View style={[styles.liveBadge, { backgroundColor: colors.live }]}>
              <Text style={styles.liveBadgeText}>{liveCount} LIVE</Text>
            </View>
          )}
        </View>
      </View>

      <FilterChips options={FILTERS} selected={filter} onSelect={setFilter} />

      {filtered.length === 0 ? (
        <View style={styles.empty}>
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No {filter.toLowerCase()} matches</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(m) => m.id}
          renderItem={({ item }) => <MatchCard match={item} />}
          contentContainerStyle={[styles.list, { paddingBottom: bottomPad + 90 }]}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={<AdBanner />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: 16, paddingBottom: 4 },
  headerRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  title: { fontSize: 26, fontFamily: "Inter_700Bold" },
  liveBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  liveBadgeText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.5,
  },
  list: { paddingHorizontal: 16, paddingTop: 8 },
  empty: { flex: 1, alignItems: "center", justifyContent: "center" },
  emptyText: { fontSize: 15, fontFamily: "Inter_500Medium" },
});
