import { useRouter } from "expo-router";
import React, { useEffect, useRef } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";

import { Match } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import FlagImage from "./FlagImage";

interface MatchCardProps {
  match: Match;
}

export function LiveDot() {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 0.3, duration: 600, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [pulseAnim]);
  return <Animated.View style={[styles.liveDot, { opacity: pulseAnim }]} />;
}

export function FeaturedMatchCard({ match }: { match: Match }) {
  const router = useRouter();
  const isLive = match.status === "live";
  const isFinished = match.status === "finished";

  return (
    <Pressable
      style={({ pressed }) => [styles.featuredCard, { opacity: pressed ? 0.95 : 1 }]}
      onPress={() => router.push(`/match/${match.id}`)}
    >
      {/* Competition header */}
      <View style={styles.featuredHeader}>
        <Text style={styles.featuredCompetition}>FIFA World Cup 2026™</Text>
        <View style={styles.featuredHeaderRight}>
          {isLive ? (
            <View style={styles.livePill}>
              <LiveDot />
              <Text style={styles.livePillText}>LIVE {match.minute}'</Text>
            </View>
          ) : isFinished ? (
            <Text style={styles.featuredDateTime}>Full Time</Text>
          ) : (
            <Text style={styles.featuredDateTime}>{match.date} · {match.time}</Text>
          )}
        </View>
      </View>

      {/* Teams row */}
      <View style={styles.featuredTeamsRow}>
        {/* Team A */}
        <View style={styles.featuredTeam}>
          <FlagImage iso2={match.teamA.flag} size={62} style={styles.featuredFlagImg} />
          <Text style={styles.featuredTeamName}>{match.teamA.name}</Text>
        </View>

        {/* Center: score or VS */}
        <View style={styles.featuredCenter}>
          {isLive || isFinished ? (
            <>
              <Text style={styles.featuredScore}>
                {match.scoreA} – {match.scoreB}
              </Text>
            </>
          ) : (
            <Text style={styles.featuredVS}>vs</Text>
          )}
        </View>

        {/* Team B */}
        <View style={styles.featuredTeam}>
          <FlagImage iso2={match.teamB.flag} size={62} style={styles.featuredFlagImg} />
          <Text style={styles.featuredTeamName}>{match.teamB.name}</Text>
        </View>
      </View>

      {/* Bottom: group info */}
      <Text style={styles.featuredBottom}>Group Stage · {match.group}</Text>
    </Pressable>
  );
}

export default function MatchCard({ match }: MatchCardProps) {
  const colors = useColors();
  const router = useRouter();

  const isLive = match.status === "live";
  const isFinished = match.status === "finished";

  return (
    <Pressable
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.85 : 1 },
      ]}
      onPress={() => router.push(`/match/${match.id}`)}
    >
      {/* Team A side */}
      <View style={styles.rowTeamLeft}>
        <FlagImage iso2={match.teamA.flag} size={28} />
        <Text style={[styles.rowName, { color: colors.foreground }]} numberOfLines={1}>
          {match.teamA.name}
        </Text>
      </View>

      {/* Center */}
      <View style={styles.rowCenter}>
        {isLive ? (
          <>
            <View style={styles.liveBadge}>
              <LiveDot />
              <Text style={styles.liveBadgeText}>LIVE</Text>
            </View>
            <Text style={[styles.rowScore, { color: colors.foreground }]}>
              {match.scoreA}–{match.scoreB}
            </Text>
          </>
        ) : isFinished ? (
          <>
            <Text style={[styles.rowScore, { color: colors.foreground }]}>
              {match.scoreA}–{match.scoreB}
            </Text>
            <Text style={[styles.rowStatusLabel, { color: colors.mutedForeground }]}>FT</Text>
          </>
        ) : (
          <>
            <Text style={[styles.rowTime, { color: colors.primary }]}>{match.time}</Text>
            <Text style={[styles.rowDate, { color: colors.mutedForeground }]}>{match.date}</Text>
          </>
        )}
      </View>

      {/* Team B side */}
      <View style={styles.rowTeamRight}>
        <Text style={[styles.rowName, { color: colors.foreground }]} numberOfLines={1}>
          {match.teamB.name}
        </Text>
        <FlagImage iso2={match.teamB.flag} size={28} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  /* Featured card */
  featuredCard: {
    borderRadius: 18,
    paddingVertical: 20,
    paddingHorizontal: 24,
    backgroundColor: "#141823",
    borderWidth: 1,
    borderColor: "#252D42",
    gap: 20,
  },
  featuredHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  featuredCompetition: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: "#8A9BC0",
    flexShrink: 1,
  },
  featuredHeaderRight: {
    alignItems: "flex-end",
  },
  featuredDateTime: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "#8A9BC0",
  },
  livePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#E53935",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  livePillText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.5,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#FFFFFF",
  },
  featuredTeamsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  featuredTeam: {
    flex: 1,
    alignItems: "center",
    gap: 12,
  },
  featuredFlagImg: {
    borderRadius: 8,
  },
  featuredTeamName: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
    textAlign: "center",
  },
  featuredCenter: {
    alignItems: "center",
    paddingHorizontal: 8,
    gap: 4,
  },
  featuredScore: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    color: "#C9A84C",
    letterSpacing: 1,
    textAlign: "center",
  },
  featuredVS: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: "#8A9BC0",
    letterSpacing: 1,
  },
  featuredBottom: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "#8A9BC0",
    textAlign: "center",
  },

  /* Compact row card */
  row: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 8,
  },
  rowTeamLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  rowTeamRight: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 8,
  },
  rowName: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    flexShrink: 1,
  },
  rowCenter: {
    alignItems: "center",
    minWidth: 80,
    gap: 3,
  },
  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#E53935",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  liveBadgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.5,
  },
  rowScore: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    letterSpacing: 1,
  },
  rowStatusLabel: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
  },
  rowTime: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
  rowDate: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
});
