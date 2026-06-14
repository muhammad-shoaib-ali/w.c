import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import AdBanner from "@/components/AdBanner";
import FlagImage from "@/components/FlagImage";
import { FeaturedMatchCard } from "@/components/MatchCard";
import NewsCard from "@/components/NewsCard";
import { Match, Player, useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

// ── Tournament opening match UTC time ────────────────────────────────────────
const OPENING_MATCH_UTC = new Date("2026-06-11T19:00:00Z");

function useCountdown(target: Date) {
  const [diff, setDiff] = useState(() => target.getTime() - Date.now());
  useEffect(() => {
    const id = setInterval(() => setDiff(target.getTime() - Date.now()), 1000);
    return () => clearInterval(id);
  }, [target]);
  if (diff <= 0) return null;
  const totalSecs = Math.floor(diff / 1000);
  const days = Math.floor(totalSecs / 86400);
  const hours = Math.floor((totalSecs % 86400) / 3600);
  const mins = Math.floor((totalSecs % 3600) / 60);
  const secs = totalSecs % 60;
  return { days, hours, mins, secs };
}

// ── Countdown banner ──────────────────────────────────────────────────────────
function CountdownBanner() {
  const colors = useColors();
  const countdown = useCountdown(OPENING_MATCH_UTC);

  if (!countdown) return null;

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <View style={[styles.countdownCard, { backgroundColor: colors.card, borderColor: colors.primary + "44" }]}>
      <View style={styles.countdownTop}>
        <View style={[styles.countdownDot, { backgroundColor: colors.primary }]} />
        <Text style={[styles.countdownLabel, { color: colors.primary }]}>TOURNAMENT STARTS IN</Text>
      </View>
      <View style={styles.countdownRow}>
        {[
          { val: countdown.days, label: "DAYS" },
          { val: countdown.hours, label: "HRS" },
          { val: countdown.mins, label: "MIN" },
          { val: countdown.secs, label: "SEC" },
        ].map(({ val, label }, i) => (
          <React.Fragment key={label}>
            {i > 0 && <Text style={[styles.countdownColon, { color: colors.primary }]}>:</Text>}
            <View style={styles.countdownUnit}>
              <Text style={[styles.countdownNum, { color: colors.foreground }]}>{pad(val)}</Text>
              <Text style={[styles.countdownUnitLabel, { color: colors.mutedForeground }]}>{label}</Text>
            </View>
          </React.Fragment>
        ))}
      </View>
      <Text style={[styles.countdownSub, { color: colors.mutedForeground }]}>
        ⚽ Mexico vs South Africa · Estadio Banorte, Mexico City
      </Text>
    </View>
  );
}

// ── Match row (live / upcoming / finished) ────────────────────────────────────
function MatchRow({ match, onPress }: { match: Match; onPress: () => void }) {
  const colors = useColors();
  const isLive = match.status === "live";
  const isUpcoming = match.status === "upcoming";
  const isFinished = match.status === "finished";

  return (
    <Pressable
      style={({ pressed }) => [
        styles.matchRow,
        { borderBottomColor: colors.border, opacity: pressed ? 0.8 : 1 },
      ]}
      onPress={onPress}
    >
      {/* Team A */}
      <View style={styles.matchTeam}>
        <FlagImage iso2={match.teamA.flag} size={22} style={styles.matchFlag} />
        <Text style={[styles.matchCode, { color: colors.foreground }]} numberOfLines={1}>
          {match.teamA.code}
        </Text>
      </View>

      {/* Center */}
      <View style={styles.matchCenter}>
        {isUpcoming ? (
          <>
            <Text style={[styles.matchTime, { color: colors.foreground }]}>{match.time}</Text>
            <Text style={[styles.matchMeta, { color: colors.mutedForeground }]} numberOfLines={1}>
              {match.date}
            </Text>
          </>
        ) : isLive ? (
          <>
            <View style={styles.liveScoreRow}>
              <View style={[styles.livePip, { backgroundColor: colors.live }]} />
              <Text style={[styles.matchScore, { color: colors.live }]}>
                {match.scoreA} – {match.scoreB}
              </Text>
              <Text style={[styles.liveMin, { color: colors.live }]}>
                {match.displayClock || `${match.minute}'`}
              </Text>
            </View>
            <Text style={[styles.matchMeta, { color: colors.mutedForeground }]}>{match.group}</Text>
          </>
        ) : (
          <>
            <Text style={[styles.matchScore, { color: colors.foreground }]}>
              {match.scoreA} – {match.scoreB}
            </Text>
            <Text style={[styles.matchMeta, { color: colors.mutedForeground }]} numberOfLines={1}>
              {match.group} · FT
            </Text>
          </>
        )}
      </View>

      {/* Team B */}
      <View style={[styles.matchTeam, styles.matchTeamRight]}>
        <Text style={[styles.matchCode, { color: colors.foreground }]} numberOfLines={1}>
          {match.teamB.code}
        </Text>
        <FlagImage iso2={match.teamB.flag} size={22} style={styles.matchFlag} />
      </View>

      {/* Group pill */}
      {isUpcoming && (
        <View style={[styles.groupPill, { backgroundColor: colors.muted }]}>
          <Text style={[styles.groupPillText, { color: colors.mutedForeground }]}>
            {match.group.replace("Group ", "Grp ")}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

// ── Section wrapper ───────────────────────────────────────────────────────────
function Section({
  title, icon, linkLabel, onLink, loading, error, children,
}: {
  title: string; icon: string; linkLabel?: string; onLink?: () => void;
  loading?: boolean; error?: string | null; children: React.ReactNode;
}) {
  const colors = useColors();
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <View style={styles.sectionTitleRow}>
          <Feather name={icon as any} size={15} color={colors.primary} />
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{title}</Text>
        </View>
        <View style={styles.sectionRight}>
          {loading && <ActivityIndicator size="small" color={colors.primary} style={{ marginRight: 6 }} />}
          {linkLabel && onLink && (
            <Pressable style={styles.seeAllBtn} onPress={onLink}>
              <Text style={[styles.seeAll, { color: colors.primary }]}>{linkLabel}</Text>
              <Feather name="chevron-right" size={14} color={colors.primary} />
            </Pressable>
          )}
        </View>
      </View>
      {error ? (
        <Text style={[styles.errorText, { color: colors.mutedForeground }]}>{error}</Text>
      ) : children}
    </View>
  );
}

// ── Star player card ──────────────────────────────────────────────────────────
function StarCard({ player, onPress }: { player: Player; onPress: () => void }) {
  const colors = useColors();
  const [imgError, setImgError] = useState(false);
  const photoUri = player.photoUrl && !imgError ? player.photoUrl : null;

  return (
    <Pressable
      style={({ pressed }) => [
        styles.starCard,
        { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.85 : 1 },
      ]}
      onPress={onPress}
    >
      <View style={[styles.starAvatar, { backgroundColor: player.teamColor, overflow: "hidden" }]}>
        {photoUri ? (
          <Image
            source={{ uri: photoUri }}
            style={styles.avatarImage}
            resizeMode="cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <Text style={[styles.starAvatarText, { color: player.teamTextColor }]}>
            {player.firstName.charAt(0)}
          </Text>
        )}
      </View>
      <Text style={[styles.starName, { color: colors.foreground }]} numberOfLines={1}>
        {player.firstName}
      </Text>
      <Text style={[styles.starTeam, { color: colors.mutedForeground }]} numberOfLines={1}>
        {player.teamCode}
      </Text>
      <View style={[styles.starBadge, { backgroundColor: player.teamColor + "33" }]}>
        <Text style={[styles.starBadgeText, { color: player.teamColor }]}>
          ⚽ {player.worldCupGoals}
        </Text>
      </View>
    </Pressable>
  );
}

function ScorerAvatar({ player }: { player: Player }) {
  const [imgError, setImgError] = useState(false);
  const photoUri = player.photoUrl && !imgError ? player.photoUrl : null;

  return (
    <View style={[styles.scorerAvatar, { backgroundColor: player.teamColor, overflow: "hidden" }]}>
      {photoUri ? (
        <Image
          source={{ uri: photoUri }}
          style={styles.avatarImage}
          resizeMode="cover"
          onError={() => setImgError(true)}
        />
      ) : (
        <Text style={[styles.scorerAvatarText, { color: player.teamTextColor }]}>
          {player.firstName.charAt(0)}
        </Text>
      )}
    </View>
  );
}

// ── Main screen ───────────────────────────────────────────────────────────────
export default function HomeScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { matches, matchesLoading, matchesError, teams, players, news, unreadCount, refreshMatches } = useApp();

  const scrollY = useRef(new Animated.Value(0)).current;
  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : insets.bottom;

  const now = new Date();
  const dateStr = now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  // Derived lists — real ESPN data
  const liveMatches = matches.filter((m) => m.status === "live");
  const recentResults = matches.filter((m) => m.status === "finished").slice(-5).reverse();
  const upcomingFixtures = matches.filter((m) => m.status === "upcoming").slice(0, 8);

  const tournamentStarted = recentResults.length > 0 || liveMatches.length > 0;

  // Star players for pre-tournament showcase (sorted by world cup goals)
  const starPlayers = [...players]
    .sort((a, b) => b.worldCupGoals - a.worldCupGoals || b.caps - a.caps)
    .slice(0, 8);

  // Top scorers (only shown if tournament has started)
  const topScorers = [...players]
    .filter((p) => p.goals > 0)
    .sort((a, b) => b.goals - a.goals || b.assists - a.assists)
    .slice(0, 5);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Animated.ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingTop: topPad + 12, paddingBottom: bottomPad + 90 }]}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
        scrollEventThrottle={16}
      >
        {/* ── Header ── */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.headerTitle, { color: colors.primary }]}>World Cup 2026</Text>
            <Text style={[styles.headerDate, { color: colors.mutedForeground }]}>{dateStr}</Text>
          </View>
          <Pressable
            style={[styles.notifBtn, { backgroundColor: colors.muted }]}
            onPress={() => router.push("/notifications")}
          >
            <Feather name="bell" size={20} color={colors.foreground} />
            {unreadCount > 0 && (
              <View style={[styles.notifDot, { backgroundColor: colors.live }]}>
                <Text style={styles.notifDotText}>{unreadCount}</Text>
              </View>
            )}
          </Pressable>
        </View>

        {/* ── AI Search Bar ── */}
        <Pressable
          style={[styles.searchBar, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={() => router.push("/ai")}
        >
          <Feather name="search" size={15} color={colors.mutedForeground} />
          <Text style={[styles.searchPlaceholder, { color: colors.mutedForeground }]}>
            Ask anything about the World Cup...
          </Text>
          <View style={[styles.aiChip, { backgroundColor: colors.primary }]}>
            <Feather name="zap" size={11} color={colors.primaryForeground} />
            <Text style={[styles.aiChipText, { color: colors.primaryForeground }]}>AI</Text>
          </View>
        </Pressable>

        {/* ── Countdown (pre-tournament only) ── */}
        {!tournamentStarted && <CountdownBanner />}

        {/* ── Live matches ── */}
        {liveMatches.length > 0 && (
          <Section title="Live Now" icon="radio" loading={matchesLoading}>
            <FeaturedMatchCard match={liveMatches[0]} />
            {liveMatches.length > 1 && (
              <View style={[styles.listCard, { backgroundColor: colors.card, borderColor: colors.border, marginTop: 8 }]}>
                {liveMatches.slice(1).map((m) => (
                  <MatchRow key={m.id} match={m} onPress={() => router.push(`/match/${m.id}`)} />
                ))}
              </View>
            )}
          </Section>
        )}

        {/* ── Recent Results ── */}
        {recentResults.length > 0 && (
          <Section
            title="Recent Results"
            icon="check-circle"
            linkLabel="All Matches"
            onLink={() => router.push("/matches")}
            loading={matchesLoading}
          >
            <View style={[styles.listCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {recentResults.map((m) => (
                <MatchRow key={m.id} match={m} onPress={() => router.push(`/match/${m.id}`)} />
              ))}
            </View>
          </Section>
        )}

        {/* ── Upcoming Fixtures ── */}
        {upcomingFixtures.length > 0 && (
          <Section
            title={tournamentStarted ? "Upcoming Fixtures" : "Opening Schedule"}
            icon="calendar"
            linkLabel="Full Schedule"
            onLink={() => router.push("/matches")}
            loading={matchesLoading}
            error={matchesError && matches.length === 0 ? matchesError : null}
          >
            <View style={[styles.listCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {upcomingFixtures.map((m) => (
                <MatchRow key={m.id} match={m} onPress={() => router.push(`/match/${m.id}`)} />
              ))}
            </View>
          </Section>
        )}

        {/* ── Loading state (first load) ── */}
        {matchesLoading && matches.length === 0 && !matchesError && (
          <View style={styles.loadingBlock}>
            <ActivityIndicator color={colors.primary} size="large" />
            <Text style={[styles.loadingText, { color: colors.mutedForeground }]}>
              Loading schedule from ESPN...
            </Text>
          </View>
        )}

        {/* ── Top Scorers (only when goals scored) ── */}
        {topScorers.length > 0 && (
          <Section title="Top Scorers" icon="award" linkLabel="All Players" onLink={() => router.push("/players")}>
            <View style={[styles.listCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {topScorers.map((p, i) => (
                <Pressable
                  key={p.id}
                  style={({ pressed }) => [
                    styles.scorerRow,
                    { borderBottomColor: colors.border, opacity: pressed ? 0.8 : 1 },
                  ]}
                  onPress={() => router.push(`/players/${p.id}`)}
                >
                  <Text style={[styles.scorerRank, { color: colors.mutedForeground }]}>{i + 1}</Text>
                  <ScorerAvatar player={p} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.scorerName, { color: colors.foreground }]}>
                      {p.firstName} {p.name.split(" ").slice(-1)[0]}
                    </Text>
                    <Text style={[styles.scorerTeam, { color: colors.mutedForeground }]}>{p.teamCode}</Text>
                  </View>
                  <View style={[styles.goalBadge, { backgroundColor: colors.primary + "22" }]}>
                    <Text style={[styles.goalNum, { color: colors.primary }]}>{p.goals}</Text>
                    <Text style={[styles.goalLabel, { color: colors.mutedForeground }]}>G</Text>
                  </View>
                  {p.assists > 0 && (
                    <View style={[styles.goalBadge, { backgroundColor: colors.muted, marginLeft: 4 }]}>
                      <Text style={[styles.goalNum, { color: colors.mutedForeground }]}>{p.assists}</Text>
                      <Text style={[styles.goalLabel, { color: colors.mutedForeground }]}>A</Text>
                    </View>
                  )}
                </Pressable>
              ))}
            </View>
          </Section>
        )}

        {/* ── Star Players to Watch (pre-tournament) ── */}
        {!tournamentStarted && starPlayers.length > 0 && (
          <Section title="Stars to Watch" icon="star" linkLabel="All Players" onLink={() => router.push("/players")}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.starsRow}>
              {starPlayers.map((p) => (
                <StarCard key={p.id} player={p} onPress={() => router.push(`/players/${p.id}`)} />
              ))}
            </ScrollView>
          </Section>
        )}

        {/* ── Groups Preview ── */}
        {teams.length > 0 && !tournamentStarted && (
          <Section title="The 12 Groups" icon="grid" linkLabel="All Teams" onLink={() => router.push("/teams")}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.groupsRow}>
              {["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"].map((g) => {
                const grpTeams = teams.filter((t) => t.group === `Group ${g}`);
                return (
                  <Pressable
                    key={g}
                    style={[styles.groupCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                    onPress={() => router.push("/teams")}
                  >
                    <Text style={[styles.groupCardLabel, { color: colors.primary }]}>Group {g}</Text>
                    {grpTeams.map((t) => (
                      <View key={t.id} style={styles.groupTeamRow}>
                        <FlagImage iso2={t.flag} size={16} style={{ borderRadius: 2 }} />
                        <Text style={[styles.groupTeamName, { color: colors.foreground }]} numberOfLines={1}>
                          {t.name}
                        </Text>
                      </View>
                    ))}
                  </Pressable>
                );
              })}
            </ScrollView>
          </Section>
        )}

        {/* ── Banner Ad ── */}
        <AdBanner />

        {/* ── Latest News ── */}
        {news.length > 0 && (
          <Section title="Latest News" icon="rss" linkLabel="See All" onLink={() => router.push("/news")}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.newsRow}>
              {news.slice(0, 5).map((item) => (
                <NewsCard key={item.id} item={item} featured />
              ))}
            </ScrollView>
          </Section>
        )}
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 16 },

  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 },
  headerTitle: { fontSize: 26, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  headerDate: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  notifBtn: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  notifDot: { position: "absolute", top: 6, right: 6, width: 16, height: 16, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  notifDotText: { color: "#FFF", fontSize: 9, fontFamily: "Inter_700Bold" },

  searchBar: { flexDirection: "row", alignItems: "center", borderRadius: 24, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 8, marginBottom: 18, gap: 10 },
  searchPlaceholder: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular" },
  aiChip: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  aiChipText: { fontSize: 11, fontFamily: "Inter_700Bold" },

  // Countdown
  countdownCard: { borderRadius: 16, borderWidth: 1.5, padding: 18, marginBottom: 22, alignItems: "center" },
  countdownTop: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 14 },
  countdownDot: { width: 8, height: 8, borderRadius: 4 },
  countdownLabel: { fontSize: 11, fontFamily: "Inter_700Bold", letterSpacing: 1.5 },
  countdownRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 },
  countdownColon: { fontSize: 28, fontFamily: "Inter_700Bold", marginBottom: 12 },
  countdownUnit: { alignItems: "center" },
  countdownNum: { fontSize: 36, fontFamily: "Inter_700Bold", letterSpacing: -1 },
  countdownUnitLabel: { fontSize: 10, fontFamily: "Inter_500Medium", letterSpacing: 1 },
  countdownSub: { fontSize: 12, fontFamily: "Inter_400Regular", textAlign: "center" },

  // Sections
  section: { marginBottom: 22 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  sectionTitleRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_700Bold" },
  sectionRight: { flexDirection: "row", alignItems: "center" },
  seeAllBtn: { flexDirection: "row", alignItems: "center", gap: 2 },
  seeAll: { fontSize: 13, fontFamily: "Inter_600SemiBold" },

  errorText: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center", paddingVertical: 12 },

  listCard: { borderRadius: 14, borderWidth: 1, overflow: "hidden" },

  // Match row
  matchRow: { flexDirection: "row", alignItems: "center", paddingVertical: 11, paddingHorizontal: 14, borderBottomWidth: 1, flexWrap: "wrap", gap: 4 },
  matchTeam: { flex: 1, flexDirection: "row", alignItems: "center", gap: 7 },
  matchTeamRight: { justifyContent: "flex-end" },
  matchFlag: { borderRadius: 3 },
  matchCode: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  matchCenter: { alignItems: "center", width: 96 },
  liveScoreRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  livePip: { width: 6, height: 6, borderRadius: 3 },
  matchScore: { fontSize: 16, fontFamily: "Inter_700Bold" },
  liveMin: { fontSize: 10, fontFamily: "Inter_600SemiBold" },
  matchTime: { fontSize: 15, fontFamily: "Inter_700Bold" },
  matchMeta: { fontSize: 10, fontFamily: "Inter_400Regular", marginTop: 2 },
  groupPill: { marginLeft: 4, paddingHorizontal: 7, paddingVertical: 3, borderRadius: 8 },
  groupPillText: { fontSize: 10, fontFamily: "Inter_500Medium" },

  // Loading
  loadingBlock: { alignItems: "center", paddingVertical: 32, gap: 12 },
  loadingText: { fontSize: 13, fontFamily: "Inter_400Regular" },

  // Top scorers
  scorerRow: { flexDirection: "row", alignItems: "center", paddingVertical: 12, paddingHorizontal: 14, gap: 12, borderBottomWidth: 1 },
  scorerRank: { fontSize: 12, fontFamily: "Inter_700Bold", width: 16, textAlign: "center" },
  scorerAvatar: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  scorerAvatarText: { fontSize: 14, fontFamily: "Inter_700Bold" },
  scorerName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  scorerTeam: { fontSize: 11, fontFamily: "Inter_400Regular" },
  goalBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, flexDirection: "row", alignItems: "baseline", gap: 2 },
  goalNum: { fontSize: 15, fontFamily: "Inter_700Bold" },
  goalLabel: { fontSize: 10, fontFamily: "Inter_500Medium" },

  // Stars
  starsRow: { gap: 10, paddingRight: 16 },
  starCard: { width: 90, borderRadius: 14, borderWidth: 1, padding: 12, alignItems: "center", gap: 4 },
  starAvatar: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", marginBottom: 2, overflow: "hidden" },
  avatarImage: { width: "100%", height: "100%" },
  starAvatarText: { fontSize: 18, fontFamily: "Inter_700Bold" },
  starName: { fontSize: 11, fontFamily: "Inter_600SemiBold", textAlign: "center" },
  starTeam: { fontSize: 10, fontFamily: "Inter_400Regular" },
  starBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  starBadgeText: { fontSize: 11, fontFamily: "Inter_700Bold" },

  // Groups
  groupsRow: { gap: 10, paddingRight: 16 },
  groupCard: { width: 140, borderRadius: 14, borderWidth: 1, padding: 14, gap: 6 },
  groupCardLabel: { fontSize: 13, fontFamily: "Inter_700Bold", marginBottom: 4 },
  groupTeamRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  groupTeamName: { fontSize: 12, fontFamily: "Inter_400Regular", flex: 1 },

  // News
  newsRow: { gap: 0, paddingRight: 16 },
});
