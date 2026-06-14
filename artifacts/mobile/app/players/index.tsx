import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Player, useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const POSITIONS = ["All", "Forward", "Midfielder", "Defender", "Goalkeeper"];

const POSITION_ICON: Record<string, keyof typeof Feather.glyphMap> = {
  Forward: "target",
  Midfielder: "activity",
  Defender: "shield",
  Goalkeeper: "disc",
};

function PlayerRowAvatar({ player }: { player: Player }) {
  const [imgError, setImgError] = useState(false);
  const photoUri = player.photoUrl && !imgError ? player.photoUrl : null;

  return (
    <View
      style={[
        styles.avatar,
        { backgroundColor: player.teamColor, overflow: "hidden" },
      ]}
    >
      {photoUri ? (
        <Image
          source={{ uri: photoUri }}
          style={styles.avatarImage}
          resizeMode="cover"
          onError={() => setImgError(true)}
        />
      ) : (
        <Text style={[styles.avatarText, { color: player.teamTextColor }]}>
          {player.number}
        </Text>
      )}
    </View>
  );
}

export default function PlayersScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { players } = useApp();
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");

  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : insets.bottom;

  const filtered: Player[] = players.filter((p) => {
    const matchesPos = filter === "All" || p.position === filter;
    const matchesQuery =
      query.length === 0 ||
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.firstName.toLowerCase().includes(query.toLowerCase()) ||
      p.teamCode.toLowerCase().includes(query.toLowerCase());
    return matchesPos && matchesQuery;
  });

  const StickyHeader = (
    <View style={[styles.stickyHeader, { backgroundColor: colors.background }]}>
      <View style={[styles.titleRow, { paddingTop: topPad + 8 }]}>
        <Pressable onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.title, { color: colors.foreground }]}>
          Featured Players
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
          placeholder="Search players..."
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
        {POSITIONS.map((pos) => {
          const isActive = pos === filter;
          return (
            <Pressable
              key={pos}
              style={[
                styles.chip,
                { backgroundColor: isActive ? colors.primary : colors.muted },
              ]}
              onPress={() => setFilter(pos)}
            >
              {pos !== "All" && (
                <Feather
                  name={POSITION_ICON[pos] ?? "user"}
                  size={12}
                  color={isActive ? colors.primaryForeground : colors.mutedForeground}
                />
              )}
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
                {pos}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Text style={[styles.hint, { color: colors.mutedForeground }]}>
        For full squad rosters, tap a team in Teams
      </Text>
      <View style={[styles.divider, { backgroundColor: colors.border }]} />
    </View>
  );

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <FlatList
        data={filtered}
        keyExtractor={(p) => p.id}
        ListHeaderComponent={StickyHeader}
        stickyHeaderIndices={[0]}
        contentContainerStyle={[styles.list, { paddingBottom: bottomPad + 90 }]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="user" size={36} color={colors.muted} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              No players found
            </Text>
          </View>
        }
        renderItem={({ item: player }) => (
          <Pressable
            style={({ pressed }) => [
              styles.playerRow,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
            onPress={() => router.push(`/players/${player.id}`)}
          >
            <PlayerRowAvatar player={player} />
            <View style={styles.playerInfo}>
              <Text style={[styles.playerName, { color: colors.foreground }]}>
                {player.firstName === player.name
                  ? player.name
                  : `${player.firstName} ${player.name.split(" ").slice(-1)[0]}`}
              </Text>
              <Text
                style={[styles.playerMeta, { color: colors.mutedForeground }]}
              >
                {player.teamCode} · {player.position}
              </Text>
            </View>
            <View style={styles.statBox}>
              <View style={styles.statItem}>
                <Feather name="target" size={12} color={colors.primary} />
                <Text style={[styles.statVal, { color: colors.foreground }]}>
                  {player.worldCupGoals}
                </Text>
              </View>
              <View style={styles.statItem}>
                <Feather name="shield" size={12} color={colors.mutedForeground} />
                <Text style={[styles.statVal, { color: colors.foreground }]}>
                  {player.caps}
                </Text>
              </View>
            </View>
            <Feather
              name="chevron-right"
              size={18}
              color={colors.mutedForeground}
            />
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
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  chipText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  hint: { fontSize: 11, fontFamily: "Inter_400Regular", paddingBottom: 2 },
  divider: { height: 1 },
  list: { paddingHorizontal: 16, paddingTop: 8 },
  playerRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
    marginBottom: 8,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
  avatarText: { fontSize: 16, fontFamily: "Inter_700Bold" },
  playerInfo: { flex: 1, gap: 4 },
  playerName: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  playerMeta: { fontSize: 12, fontFamily: "Inter_400Regular" },
  statBox: { flexDirection: "row", gap: 14, alignItems: "center" },
  statItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  statVal: { fontSize: 14, fontFamily: "Inter_700Bold" },
  empty: { alignItems: "center", paddingTop: 80, gap: 12 },
  emptyText: { fontSize: 14, fontFamily: "Inter_500Medium" },
});
