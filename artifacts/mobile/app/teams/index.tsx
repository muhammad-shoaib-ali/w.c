import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import FlagImage from "@/components/FlagImage";
import { Team, useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const GROUPS = [
  "All Groups",
  "Group A", "Group B", "Group C", "Group D",
  "Group E", "Group F", "Group G", "Group H",
  "Group I", "Group J", "Group K", "Group L",
];

export default function TeamsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { teams } = useApp();
  const [filter, setFilter] = useState("All Groups");
  const [query, setQuery] = useState("");

  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : insets.bottom;

  const filtered: Team[] = teams.filter((t) => {
    const matchesGroup =
      filter === "All Groups" || `Group ${t.group}` === filter;
    const matchesQuery =
      query.length === 0 ||
      t.name.toLowerCase().includes(query.toLowerCase()) ||
      t.code.toLowerCase().includes(query.toLowerCase());
    return matchesGroup && matchesQuery;
  });

  const StickyHeader = (
    <View style={[styles.stickyHeader, { backgroundColor: colors.background }]}>
      <View style={[styles.titleRow, { paddingTop: topPad + 8 }]}>
        <Pressable onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.title, { color: colors.foreground }]}>Teams</Text>
        <Text style={[styles.countBadge, { color: colors.mutedForeground }]}>
          {filtered.length}
        </Text>
      </View>

      <View
        style={[
          styles.searchBar,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <Feather name="search" size={15} color={colors.mutedForeground} />
        <TextInput
          style={[styles.searchInput, { color: colors.foreground }]}
          placeholder="Search teams..."
          placeholderTextColor={colors.mutedForeground}
          value={query}
          onChangeText={setQuery}
        />
        {query.length > 0 && (
          <Pressable onPress={() => setQuery("")}>
            <Feather name="x" size={15} color={colors.mutedForeground} />
          </Pressable>
        )}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
      >
        {GROUPS.map((group) => {
          const isActive = group === filter;
          return (
            <Pressable
              key={group}
              style={[
                styles.chip,
                { backgroundColor: isActive ? colors.primary : colors.muted },
              ]}
              onPress={() => setFilter(group)}
            >
              <Text
                style={[
                  styles.chipText,
                  {
                    color: isActive
                      ? colors.primaryForeground
                      : colors.mutedForeground,
                  },
                ]}
              >
                {group}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
      <View style={[styles.divider, { backgroundColor: colors.border }]} />
    </View>
  );

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <FlatList
        data={filtered}
        keyExtractor={(t) => t.id}
        ListHeaderComponent={StickyHeader}
        stickyHeaderIndices={[0]}
        contentContainerStyle={[styles.list, { paddingBottom: bottomPad + 90 }]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="shield" size={36} color={colors.muted} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              No teams found
            </Text>
          </View>
        }
        renderItem={({ item: team }) => (
          <Pressable
            style={({ pressed }) => [
              styles.teamRow,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
            onPress={() => router.push(`/teams/${team.id}`)}
          >
            <FlagImage iso2={team.flag} size={34} />
            <View style={styles.teamInfo}>
              <Text style={[styles.teamName, { color: colors.foreground }]}>
                {team.name}
              </Text>
              <Text style={[styles.teamMeta, { color: colors.mutedForeground }]}>
                Group {team.group} · FIFA #{team.rank}
              </Text>
            </View>
            <View style={styles.teamStats}>
              <Text style={[styles.teamPts, { color: colors.primary }]}>
                {team.points}
              </Text>
              <Text style={[styles.teamPtsLabel, { color: colors.mutedForeground }]}>
                PTS
              </Text>
            </View>
            <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  stickyHeader: { paddingHorizontal: 16, paddingBottom: 0, gap: 10 },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 2,
  },
  title: { fontSize: 24, fontFamily: "Inter_700Bold", flex: 1 },
  countBadge: { fontSize: 14, fontFamily: "Inter_500Medium" },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular" },
  chipsRow: { flexDirection: "row", gap: 8, paddingBottom: 6 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  chipText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  divider: { height: 1 },
  list: { paddingHorizontal: 16, paddingTop: 8 },
  teamRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
    marginBottom: 8,
  },
  teamInfo: { flex: 1, gap: 3 },
  teamName: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  teamMeta: { fontSize: 12, fontFamily: "Inter_400Regular" },
  teamStats: { alignItems: "center" },
  teamPts: { fontSize: 20, fontFamily: "Inter_700Bold" },
  teamPtsLabel: { fontSize: 10, fontFamily: "Inter_500Medium" },
  empty: { alignItems: "center", paddingTop: 80, gap: 12 },
  emptyText: { fontSize: 14, fontFamily: "Inter_500Medium" },
});
