import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import FlagImage from "@/components/FlagImage";
import { LiveDot } from "@/components/MatchCard";
import { useApp } from "@/context/AppContext";
import { useInterstitialAd } from "@/hooks/useInterstitialAd";
import { useRewardedAd } from "@/hooks/useRewardedAd";
import { useColors } from "@/hooks/useColors";

const TABS = ["Overview", "Lineups", "Stats"];

function StatBar({ label, valueA, valueB, totalA, totalB }: { label: string; valueA: number; valueB: number; totalA?: number; totalB?: number }) {
  const colors = useColors();
  const ta = totalA ?? valueA + valueB;
  const tb = totalB ?? valueA + valueB;
  const pctA = ta > 0 ? (valueA / ta) * 100 : 50;
  const pctB = tb > 0 ? (valueB / tb) * 100 : 50;

  return (
    <View style={styles.statBar}>
      <Text style={[styles.statBarValue, { color: colors.foreground }]}>{valueA}</Text>
      <View style={styles.statBarCenter}>
        <Text style={[styles.statBarLabel, { color: colors.mutedForeground }]}>{label}</Text>
        <View style={styles.barRow}>
          <View style={[styles.barSegA, { backgroundColor: colors.primary, width: `${Math.round(pctA)}%` as any }]} />
          <View style={[styles.barSegB, { backgroundColor: colors.secondary, width: `${Math.round(pctB)}%` as any }]} />
        </View>
      </View>
      <Text style={[styles.statBarValue, { color: colors.foreground }]}>{valueB}</Text>
    </View>
  );
}

export default function MatchDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { matches } = useApp();
  const [activeTab, setActiveTab] = useState(0);
  const [predictionUnlocked, setPredictionUnlocked] = useState(false);

  const { show: showInterstitial } = useInterstitialAd();
  const { show: showRewarded, isLoaded: isRewardedLoaded } = useRewardedAd({
    onRewarded: () => setPredictionUnlocked(true),
  });

  // Show interstitial on every 3rd match detail open (after 1.5s delay)
  useEffect(() => {
    const timer = setTimeout(() => showInterstitial(), 1500);
    return () => clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const match = matches.find((m) => m.id === id);

  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : insets.bottom;

  if (!match) {
    return (
      <View style={[styles.root, { backgroundColor: colors.background, paddingTop: topPad }]}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.noEvents, { color: colors.mutedForeground, textAlign: "center", marginTop: 40 }]}>Match not found</Text>
      </View>
    );
  }

  const isLive = match.status === "live";
  const isFinished = match.status === "finished";
  const isUpcoming = match.status === "upcoming";

  const getEventIcon = (type: string) => {
    if (type === "goal") return "⚽";
    if (type === "yellowCard") return "🟨";
    if (type === "redCard") return "🟥";
    if (type === "substitution") return "🔄";
    return "·";
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Hero Header */}
      <View style={[styles.heroHeader, { paddingTop: topPad + 8, backgroundColor: colors.secondary }]}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <View style={styles.heroMeta}>
          <Text style={[styles.heroGroup, { color: colors.mutedForeground }]}>
            {match.group} · {match.stadium}
          </Text>
          {isLive && (
            <View style={styles.liveChip}>
              <LiveDot />
              <Text style={styles.liveText}>{match.displayClock ?? `${match.minute}'`}</Text>
            </View>
          )}
          {isFinished && (
            <Text style={[styles.statusTag, { color: colors.mutedForeground }]}>Full Time</Text>
          )}
          {isUpcoming && (
            <Text style={[styles.statusTag, { color: colors.mutedForeground }]}>{match.date}</Text>
          )}
        </View>

        <View style={styles.heroScoreRow}>
          <View style={[styles.heroTeam, { alignItems: "flex-start" }]}>
            <FlagImage iso2={match.teamA.flag} size={40} />
            <Text style={[styles.heroTeamName, { color: colors.foreground }]}>{match.teamA.name}</Text>
          </View>

          <View style={styles.heroScore}>
            {isLive || isFinished ? (
              <Text style={[styles.heroScoreText, { color: colors.foreground }]}>
                {match.scoreA} <Text style={{ color: colors.mutedForeground }}>–</Text> {match.scoreB}
              </Text>
            ) : (
              <>
                <Text style={[styles.heroScoreText, { color: colors.foreground, fontSize: 22 }]}>{match.time}</Text>
                <Text style={[styles.heroDate, { color: colors.mutedForeground }]}>ET</Text>
              </>
            )}
            <Text style={[styles.heroDate, { color: colors.mutedForeground }]}>{match.date}</Text>
          </View>

          <View style={[styles.heroTeam, { alignItems: "flex-end" }]}>
            <FlagImage iso2={match.teamB.flag} size={40} />
            <Text style={[styles.heroTeamName, { color: colors.foreground }]}>{match.teamB.name}</Text>
          </View>
        </View>
      </View>

      {/* Tabs */}
      <View style={[styles.tabBar, { backgroundColor: colors.background, borderBottomColor: colors.border }]}>
        {TABS.map((tab, i) => (
          <Pressable key={tab} style={styles.tab} onPress={() => setActiveTab(i)}>
            <Text style={[styles.tabText, { color: activeTab === i ? colors.primary : colors.mutedForeground }]}>
              {tab}
            </Text>
            {activeTab === i && <View style={[styles.tabIndicator, { backgroundColor: colors.primary }]} />}
          </Pressable>
        ))}
      </View>

      {/* Content */}
      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPad + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── OVERVIEW ── */}
        {activeTab === 0 && (
          <View style={styles.tabContent}>
            {/* ── AI Prediction (rewarded ad unlock) ── */}
            {(isUpcoming || isLive) && (
              <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.cardTitle, { color: colors.foreground }]}>AI Match Prediction</Text>
                {predictionUnlocked ? (
                  <View style={styles.predictionContent}>
                    <Text style={[styles.predictionText, { color: colors.foreground }]}>
                      {isLive
                        ? `Based on current stats, ${match.teamA.name} has a slight edge in possession. Expect an intense final phase.`
                        : `${match.teamA.name} vs ${match.teamB.name} — this is a tightly contested fixture. Watch for set-piece opportunities.`}
                    </Text>
                  </View>
                ) : (
                  <View style={styles.rewardedContainer}>
                    <Text style={[styles.rewardedHint, { color: colors.mutedForeground }]}>
                      Watch a short ad to unlock AI prediction for this match
                    </Text>
                    <Pressable
                      style={({ pressed }) => [
                        styles.rewardedBtn,
                        { backgroundColor: isRewardedLoaded() ? colors.primary : colors.muted, opacity: pressed ? 0.85 : 1 },
                      ]}
                      onPress={() => showRewarded()}
                      disabled={!isRewardedLoaded()}
                    >
                      <Feather name="play-circle" size={16} color={isRewardedLoaded() ? colors.primaryForeground : colors.mutedForeground} />
                      <Text style={[styles.rewardedBtnText, { color: isRewardedLoaded() ? colors.primaryForeground : colors.mutedForeground }]}>
                        {isRewardedLoaded() ? "Watch Ad to Unlock" : "Loading ad..."}
                      </Text>
                    </Pressable>
                  </View>
                )}
              </View>
            )}

            {/* Upcoming match info card */}
            {isUpcoming && (
              <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.cardTitle, { color: colors.foreground }]}>Match Info</Text>
                {[
                  { icon: "calendar" as const, label: "Date", value: match.date },
                  { icon: "clock" as const, label: "Kick-off", value: `${match.time} ET` },
                  { icon: "map-pin" as const, label: "Stadium", value: match.stadium },
                  { icon: "map" as const, label: "City", value: match.city },
                  { icon: "tag" as const, label: "Stage", value: match.group },
                ].map(({ icon, label, value }) => (
                  <View key={label} style={[styles.infoRow, { borderTopColor: colors.border }]}>
                    <View style={[styles.infoIconWrap, { backgroundColor: colors.muted }]}>
                      <Feather name={icon} size={14} color={colors.primary} />
                    </View>
                    <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>{label}</Text>
                    <Text style={[styles.infoValue, { color: colors.foreground }]}>{value}</Text>
                  </View>
                ))}
              </View>
            )}

            {/* Team comparison card */}
            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.cardTitle, { color: colors.foreground }]}>Teams</Text>
              <View style={styles.teamCompareRow}>
                <View style={styles.teamCompareCol}>
                  <FlagImage iso2={match.teamA.flag} size={36} />
                  <Text style={[styles.teamCompareName, { color: colors.foreground }]}>{match.teamA.name}</Text>
                  <Text style={[styles.teamCompareCode, { color: colors.primary }]}>{match.teamA.code}</Text>
                  {match.teamA.rank > 0 && (
                    <Text style={[styles.teamCompareRank, { color: colors.mutedForeground }]}>Rank #{match.teamA.rank}</Text>
                  )}
                </View>
                <Text style={[styles.vsText, { color: colors.mutedForeground }]}>VS</Text>
                <View style={styles.teamCompareCol}>
                  <FlagImage iso2={match.teamB.flag} size={36} />
                  <Text style={[styles.teamCompareName, { color: colors.foreground }]}>{match.teamB.name}</Text>
                  <Text style={[styles.teamCompareCode, { color: colors.primary }]}>{match.teamB.code}</Text>
                  {match.teamB.rank > 0 && (
                    <Text style={[styles.teamCompareRank, { color: colors.mutedForeground }]}>Rank #{match.teamB.rank}</Text>
                  )}
                </View>
              </View>
            </View>

            {/* Possession (live/finished) */}
            {(isLive || isFinished) && match.possessionA > 0 && (
              <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.cardTitle, { color: colors.foreground }]}>Possession</Text>
                <StatBar
                  label={`${match.possessionA}% – ${100 - match.possessionA}%`}
                  valueA={match.possessionA}
                  valueB={100 - match.possessionA}
                  totalA={100}
                  totalB={100}
                />
              </View>
            )}

            {/* Match Events */}
            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.cardTitle, { color: colors.foreground }]}>
                {isUpcoming ? "Preview" : "Match Events"}
              </Text>
              {isUpcoming ? (
                <View style={styles.upcomingNote}>
                  <Feather name="info" size={16} color={colors.mutedForeground} />
                  <Text style={[styles.upcomingNoteText, { color: colors.mutedForeground }]}>
                    Live match events will appear here once the match kicks off.
                  </Text>
                </View>
              ) : match.events.length === 0 ? (
                <Text style={[styles.noEvents, { color: colors.mutedForeground }]}>No events yet</Text>
              ) : (
                [...match.events].sort((a, b) => a.minute - b.minute).map((evt) => (
                  <View key={evt.id} style={styles.eventRow}>
                    {evt.team === "A" ? (
                      <>
                        <View style={styles.eventLeft}>
                          <Text style={[styles.eventPlayer, { color: colors.foreground }]}>{evt.player}</Text>
                          {evt.detail && <Text style={[styles.eventDetail, { color: colors.mutedForeground }]}>{evt.detail}</Text>}
                        </View>
                        <View style={styles.eventCenter}>
                          <Text style={styles.eventIcon}>{getEventIcon(evt.type)}</Text>
                          <Text style={[styles.eventMinute, { color: colors.mutedForeground }]}>{evt.minute}'</Text>
                        </View>
                        <View style={styles.eventRight} />
                      </>
                    ) : (
                      <>
                        <View style={styles.eventLeft} />
                        <View style={styles.eventCenter}>
                          <Text style={[styles.eventMinute, { color: colors.mutedForeground }]}>{evt.minute}'</Text>
                          <Text style={styles.eventIcon}>{getEventIcon(evt.type)}</Text>
                        </View>
                        <View style={styles.eventRight}>
                          <Text style={[styles.eventPlayer, { color: colors.foreground, textAlign: "right" }]}>{evt.player}</Text>
                          {evt.detail && <Text style={[styles.eventDetail, { color: colors.mutedForeground, textAlign: "right" }]}>{evt.detail}</Text>}
                        </View>
                      </>
                    )}
                  </View>
                ))
              )}
            </View>
          </View>
        )}

        {/* ── LINEUPS ── */}
        {activeTab === 1 && (
          <View style={styles.tabContent}>
            {isUpcoming ? (
              <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.lineupEmptyState}>
                  <View style={[styles.lineupEmptyIcon, { backgroundColor: colors.muted }]}>
                    <Feather name="users" size={28} color={colors.primary} />
                  </View>
                  <Text style={[styles.lineupEmptyTitle, { color: colors.foreground }]}>Lineups Not Yet Announced</Text>
                  <Text style={[styles.lineupEmptyText, { color: colors.mutedForeground }]}>
                    Official starting lineups are typically announced 1 hour before kick-off.
                  </Text>
                  <View style={styles.lineupTeamsPreview}>
                    <View style={styles.lineupTeamPill}>
                      <FlagImage iso2={match.teamA.flag} size={20} />
                      <Text style={[styles.lineupTeamLabel, { color: colors.foreground }]}>{match.teamA.code}</Text>
                    </View>
                    <Text style={[styles.vsText, { color: colors.mutedForeground, fontSize: 12 }]}>VS</Text>
                    <View style={styles.lineupTeamPill}>
                      <FlagImage iso2={match.teamB.flag} size={20} />
                      <Text style={[styles.lineupTeamLabel, { color: colors.foreground }]}>{match.teamB.code}</Text>
                    </View>
                  </View>
                </View>
              </View>
            ) : (
              <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.cardTitle, { color: colors.foreground }]}>Starting XI</Text>
                {match.events.filter(e => e.type === "goal" || e.type === "yellowCard").length > 0 ? (
                  <Text style={[styles.noEvents, { color: colors.mutedForeground }]}>
                    Lineup data not available from this source.
                  </Text>
                ) : (
                  <Text style={[styles.noEvents, { color: colors.mutedForeground }]}>
                    Lineup data not available.
                  </Text>
                )}
              </View>
            )}
          </View>
        )}

        {/* ── STATS ── */}
        {activeTab === 2 && (
          <View style={styles.tabContent}>
            {(isLive || isFinished) && (match.shotsA > 0 || match.shotsB > 0) ? (
              <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.cardTitle, { color: colors.foreground }]}>Match Statistics</Text>
                {match.possessionA > 0 && (
                  <StatBar label="Possession %" valueA={match.possessionA} valueB={100 - match.possessionA} totalA={100} totalB={100} />
                )}
                {(match.shotsA > 0 || match.shotsB > 0) && (
                  <StatBar label="Shots" valueA={match.shotsA} valueB={match.shotsB} />
                )}
                {(match.cornersA > 0 || match.cornersB > 0) && (
                  <StatBar label="Corners" valueA={match.cornersA} valueB={match.cornersB} />
                )}
              </View>
            ) : (
              <View style={[styles.emptyState, { marginTop: 60 }]}>
                <View style={[styles.lineupEmptyIcon, { backgroundColor: colors.muted }]}>
                  <Feather name="bar-chart-2" size={28} color={colors.primary} />
                </View>
                <Text style={[styles.lineupEmptyTitle, { color: colors.foreground }]}>
                  {isUpcoming ? "Stats Unavailable" : "No Stats Yet"}
                </Text>
                <Text style={[styles.lineupEmptyText, { color: colors.mutedForeground }]}>
                  {isUpcoming
                    ? "Live match statistics will appear here once the game begins."
                    : "Statistics will be updated as the match progresses."}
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
  heroHeader: { paddingHorizontal: 16, paddingBottom: 20 },
  backBtn: { marginBottom: 8 },
  heroMeta: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 },
  heroGroup: { fontSize: 12, fontFamily: "Inter_500Medium", flex: 1 },
  liveChip: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: "#E5393520", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20 },
  liveText: { color: "#E53935", fontSize: 12, fontFamily: "Inter_700Bold" },
  statusTag: { fontSize: 12, fontFamily: "Inter_500Medium" },
  heroScoreRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  heroTeam: { flex: 1, gap: 8 },
  heroTeamName: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  heroScore: { alignItems: "center", gap: 4, paddingHorizontal: 8 },
  heroScoreText: { fontSize: 36, fontFamily: "Inter_700Bold", letterSpacing: 2 },
  heroDate: { fontSize: 11, fontFamily: "Inter_400Regular" },
  tabBar: { flexDirection: "row", borderBottomWidth: 1 },
  tab: { flex: 1, alignItems: "center", paddingVertical: 14, position: "relative" },
  tabText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  tabIndicator: { position: "absolute", bottom: 0, left: "25%", right: "25%", height: 2, borderRadius: 2 },
  scrollContent: { paddingHorizontal: 16, paddingTop: 16 },
  tabContent: { gap: 12 },
  card: { borderRadius: 14, borderWidth: 1, padding: 16, gap: 14 },
  cardTitle: { fontSize: 16, fontFamily: "Inter_700Bold" },
  infoRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 8, borderTopWidth: 1 },
  infoIconWrap: { width: 28, height: 28, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  infoLabel: { fontSize: 13, fontFamily: "Inter_500Medium", width: 72 },
  infoValue: { flex: 1, fontSize: 13, fontFamily: "Inter_600SemiBold", textAlign: "right" },
  teamCompareRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  teamCompareCol: { flex: 1, alignItems: "center", gap: 6 },
  teamCompareName: { fontSize: 13, fontFamily: "Inter_600SemiBold", textAlign: "center" },
  teamCompareCode: { fontSize: 16, fontFamily: "Inter_700Bold" },
  teamCompareRank: { fontSize: 11, fontFamily: "Inter_400Regular" },
  vsText: { fontSize: 16, fontFamily: "Inter_700Bold", paddingHorizontal: 8 },
  statBar: { flexDirection: "row", alignItems: "center", gap: 10 },
  statBarValue: { fontSize: 15, fontFamily: "Inter_700Bold", minWidth: 28, textAlign: "center" },
  statBarCenter: { flex: 1, gap: 4 },
  statBarLabel: { fontSize: 11, fontFamily: "Inter_500Medium", textAlign: "center" },
  barRow: { flexDirection: "row", height: 6, borderRadius: 3, overflow: "hidden" },
  barSegA: { height: 6 },
  barSegB: { height: 6 },
  upcomingNote: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  upcomingNoteText: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 20 },
  eventRow: { flexDirection: "row", alignItems: "center", paddingVertical: 6 },
  eventLeft: { flex: 1 },
  eventCenter: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 8 },
  eventRight: { flex: 1 },
  eventIcon: { fontSize: 16 },
  eventMinute: { fontSize: 12, fontFamily: "Inter_700Bold" },
  eventPlayer: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  eventDetail: { fontSize: 11, fontFamily: "Inter_400Regular" },
  noEvents: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center", paddingVertical: 12 },
  lineupEmptyState: { alignItems: "center", gap: 12, paddingVertical: 8 },
  lineupEmptyIcon: { width: 60, height: 60, borderRadius: 30, alignItems: "center", justifyContent: "center" },
  lineupEmptyTitle: { fontSize: 16, fontFamily: "Inter_700Bold", textAlign: "center" },
  lineupEmptyText: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20 },
  lineupTeamsPreview: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: 8 },
  lineupTeamPill: { flexDirection: "row", alignItems: "center", gap: 6 },
  lineupTeamLabel: { fontSize: 14, fontFamily: "Inter_700Bold" },
  emptyState: { alignItems: "center", gap: 12, paddingHorizontal: 16 },

  // Rewarded ad unlock
  rewardedContainer: { alignItems: "center", gap: 12, paddingVertical: 4 },
  rewardedHint: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20 },
  rewardedBtn: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 20, paddingVertical: 11, borderRadius: 24 },
  rewardedBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  predictionContent: { paddingVertical: 4 },
  predictionText: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 22 },
});
