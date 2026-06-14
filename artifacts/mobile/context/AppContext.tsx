import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiUrl } from "@/lib/api";

// ── Types matching ESPN API response ─────────────────────────────────────────

export interface Team {
  id: string;
  name: string;
  code: string;
  flag: string;
  color: string;
  textColor: string;
  rank: number;
  group: string;
  points: number;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  coach: string;
  wonWorldCups: number;
  logoUrl?: string;
}

export interface MatchEvent {
  id: string;
  type: "goal" | "yellowCard" | "redCard" | "substitution";
  minute: number;
  player: string;
  team: "A" | "B";
  detail?: string;
}

export interface Match {
  id: string;
  teamA: Team;
  teamB: Team;
  scoreA: number;
  scoreB: number;
  status: "live" | "upcoming" | "finished";
  minute?: number;
  displayClock?: string;
  date: string;
  time: string;
  stadium: string;
  city: string;
  country?: string;
  group: string;
  broadcast?: string;
  events: MatchEvent[];
  possessionA: number;
  shotsA: number;
  shotsB: number;
  cornersA: number;
  cornersB: number;
}

export interface Player {
  id: string;
  teamId: string;
  teamCode: string;
  teamColor: string;
  teamTextColor: string;
  name: string;
  firstName: string;
  position: "Forward" | "Midfielder" | "Defender" | "Goalkeeper";
  number: number;
  age: number;
  height: string;
  club: string;
  foot: "Right" | "Left";
  goals: number;
  assists: number;
  caps: number;
  worldCupGoals: number;
  photoUrl?: string;
}

export interface NewsItem {
  id: string;
  title: string;
  summary: string[];
  content: string;
  source: string;
  timestamp: string;
  tags: ("Transfers" | "Injuries" | "Tournament")[];
  readingTime: string;
  imageColor: string;
  imageUrl: string | null;
  url: string | null;
  aiSummary: boolean;
}

export interface Notification {
  id: string;
  type: "goal" | "card" | "news" | "match";
  title: string;
  description: string;
  timeAgo: string;
  read: boolean;
  matchId?: string;
  newsId?: string;
}

// ── Star players (pre-tournament, goals reset to 0) ───────────────────────────
// ESPN headshot CDN: https://a.espncdn.com/i/headshots/soccer/players/full/{id}.png
const ESPN = (id: number) => `https://a.espncdn.com/i/headshots/soccer/players/full/${id}.png`;

const STAR_PLAYERS: Player[] = [
  { id: "p1",  teamId: "arg", teamCode: "ARG", teamColor: "#74ACDF", teamTextColor: "#FFFFFF", name: "L. Messi",      firstName: "Lionel",    position: "Forward",    number: 10, age: 38, height: "1.70m", club: "Inter Miami",      foot: "Left",  goals: 3, assists: 2, caps: 191, worldCupGoals: 13, photoUrl: ESPN(45843) },
  { id: "p2",  teamId: "fra", teamCode: "FRA", teamColor: "#002395", teamTextColor: "#FFFFFF", name: "K. Mbappé",     firstName: "Kylian",    position: "Forward",    number: 7,  age: 27, height: "1.78m", club: "Real Madrid",      foot: "Left",  goals: 3, assists: 1, caps: 89,  worldCupGoals: 12, photoUrl: ESPN(231568) },
  { id: "p3",  teamId: "bra", teamCode: "BRA", teamColor: "#009C3B", teamTextColor: "#FFD700", name: "Vinicius Jr.", firstName: "Vinicius",  position: "Forward",    number: 7,  age: 25, height: "1.76m", club: "Real Madrid",      foot: "Right", goals: 3, assists: 2, caps: 45,  worldCupGoals: 4,  photoUrl: ESPN(238744) },
  { id: "p4",  teamId: "por", teamCode: "POR", teamColor: "#006600", teamTextColor: "#FFD700", name: "C. Ronaldo",   firstName: "Cristiano", position: "Forward",    number: 7,  age: 41, height: "1.87m", club: "Al Nassr",         foot: "Right", goals: 2, assists: 0, caps: 221, worldCupGoals: 8,  photoUrl: ESPN(22774) },
  { id: "p5",  teamId: "esp", teamCode: "ESP", teamColor: "#C60B1E", teamTextColor: "#FFD700", name: "L. Yamal",     firstName: "Lamine",    position: "Forward",    number: 19, age: 19, height: "1.80m", club: "Barcelona",        foot: "Right", goals: 3, assists: 2, caps: 24,  worldCupGoals: 3,  photoUrl: ESPN(362150) },
  { id: "p6",  teamId: "bra", teamCode: "BRA", teamColor: "#009C3B", teamTextColor: "#FFD700", name: "Neymar",       firstName: "Neymar",    position: "Forward",    number: 10, age: 34, height: "1.75m", club: "Santos",           foot: "Right", goals: 2, assists: 1, caps: 125, worldCupGoals: 8,  photoUrl: ESPN(132204) },
  { id: "p7",  teamId: "ger", teamCode: "GER", teamColor: "#333333", teamTextColor: "#FFFFFF", name: "T. Müller",    firstName: "Thomas",    position: "Forward",    number: 25, age: 36, height: "1.86m", club: "Bayern Munich",    foot: "Right", goals: 1, assists: 2, caps: 131, worldCupGoals: 10, photoUrl: ESPN(123465) },
  { id: "p8",  teamId: "ned", teamCode: "NED", teamColor: "#FF6B00", teamTextColor: "#FFFFFF", name: "V. Van Dijk",  firstName: "Virgil",    position: "Defender",   number: 4,  age: 34, height: "1.93m", club: "Liverpool",        foot: "Right", goals: 0, assists: 1, caps: 72,  worldCupGoals: 0,  photoUrl: ESPN(169191) },
  { id: "p9",  teamId: "esp", teamCode: "ESP", teamColor: "#C60B1E", teamTextColor: "#FFD700", name: "Pedri",        firstName: "Pedri",     position: "Midfielder", number: 8,  age: 23, height: "1.74m", club: "Barcelona",        foot: "Left",  goals: 1, assists: 2, caps: 38,  worldCupGoals: 1,  photoUrl: ESPN(250465) },
  { id: "p10", teamId: "fra", teamCode: "FRA", teamColor: "#002395", teamTextColor: "#FFFFFF", name: "A. Griezmann", firstName: "Antoine",   position: "Forward",    number: 7,  age: 35, height: "1.76m", club: "Atletico Madrid",  foot: "Left",  goals: 2, assists: 1, caps: 134, worldCupGoals: 7,  photoUrl: ESPN(175943) },
  { id: "p11", teamId: "ned", teamCode: "NED", teamColor: "#FF6B00", teamTextColor: "#FFFFFF", name: "C. Gakpo",     firstName: "Cody",      position: "Forward",    number: 11, age: 25, height: "1.89m", club: "Liverpool",        foot: "Left",  goals: 1, assists: 1, caps: 38,  worldCupGoals: 3,  photoUrl: ESPN(249524) },
  { id: "p12", teamId: "por", teamCode: "POR", teamColor: "#006600", teamTextColor: "#FFD700", name: "B. Fernandes", firstName: "Bruno",     position: "Midfielder", number: 8,  age: 30, height: "1.79m", club: "Manchester United",foot: "Right", goals: 1, assists: 2, caps: 75,  worldCupGoals: 1,  photoUrl: ESPN(238692) },
  { id: "p13", teamId: "ger", teamCode: "GER", teamColor: "#333333", teamTextColor: "#FFFFFF", name: "F. Wirtz",     firstName: "Florian",   position: "Midfielder", number: 10, age: 22, height: "1.76m", club: "Bayer Leverkusen", foot: "Left",  goals: 1, assists: 0, caps: 29,  worldCupGoals: 1,  photoUrl: ESPN(303748) },
  { id: "p14", teamId: "usa", teamCode: "USA", teamColor: "#002868", teamTextColor: "#FFFFFF", name: "C. Pulisic",   firstName: "Christian", position: "Forward",    number: 10, age: 27, height: "1.77m", club: "AC Milan",         foot: "Right", goals: 1, assists: 1, caps: 74,  worldCupGoals: 1,  photoUrl: ESPN(222378) },
  { id: "p15", teamId: "col", teamCode: "COL", teamColor: "#FCD116", teamTextColor: "#003087", name: "L. Díaz",      firstName: "Luis",      position: "Forward",    number: 7,  age: 27, height: "1.78m", club: "Liverpool",        foot: "Left",  goals: 2, assists: 0, caps: 48,  worldCupGoals: 2,  photoUrl: ESPN(257390) },
  { id: "p16", teamId: "bra", teamCode: "BRA", teamColor: "#009C3B", teamTextColor: "#FFD700", name: "Rodrygo",     firstName: "Rodrygo",   position: "Forward",    number: 11, age: 24, height: "1.74m", club: "Real Madrid",      foot: "Right", goals: 1, assists: 1, caps: 31,  worldCupGoals: 1,  photoUrl: ESPN(267804) },
  { id: "p17", teamId: "cro", teamCode: "CRO", teamColor: "#FF0000", teamTextColor: "#FFFFFF", name: "L. Modrić",    firstName: "Luka",      position: "Midfielder", number: 10, age: 40, height: "1.72m", club: "Real Madrid",      foot: "Right", goals: 1, assists: 1, caps: 177, worldCupGoals: 3,  photoUrl: ESPN(76762) },
  { id: "p18", teamId: "esp", teamCode: "ESP", teamColor: "#C60B1E", teamTextColor: "#FFD700", name: "A. Morata",    firstName: "Álvaro",    position: "Forward",    number: 9,  age: 33, height: "1.89m", club: "AC Milan",         foot: "Right", goals: 2, assists: 0, caps: 80,  worldCupGoals: 2,  photoUrl: ESPN(157143) },
  { id: "p19", teamId: "jam", teamCode: "JPN", teamColor: "#BC002D", teamTextColor: "#FFFFFF", name: "Y. Mitoma",    firstName: "Kaoru",     position: "Forward",    number: 11, age: 27, height: "1.78m", club: "Brighton",         foot: "Left",  goals: 1, assists: 0, caps: 32,  worldCupGoals: 1,  photoUrl: ESPN(274278) },
  { id: "p20", teamId: "mar", teamCode: "MAR", teamColor: "#C1272D", teamTextColor: "#FFFFFF", name: "H. Ziyech",    firstName: "Hakim",     position: "Midfielder", number: 7,  age: 32, height: "1.81m", club: "Galatasaray",      foot: "Left",  goals: 1, assists: 0, caps: 55,  worldCupGoals: 1,  photoUrl: ESPN(176733) }
];

const INITIAL_NOTIFICATIONS: Notification[] = [
  { id: "notif1", type: "match", title: "Tournament in 4 Days!", description: "Opening match: Mexico vs South Africa — June 11 at Estadio Banorte, Mexico City.", timeAgo: "Just now", read: false },
  { id: "notif2", type: "news", title: "Draw Complete", description: "All 48 teams confirmed across 12 groups for the first ever 48-team World Cup.", timeAgo: "1 hour ago", read: false },
  { id: "notif3", type: "match", title: "USA vs Paraguay", description: "USA kicks off their campaign June 13 at SoFi Stadium, Inglewood CA.", timeAgo: "2 hours ago", read: true },
];

// ── Context types ─────────────────────────────────────────────────────────────

interface AppContextType {
  matches: Match[];
  matchesLoading: boolean;
  matchesError: string | null;
  teams: Team[];
  teamsLoading: boolean;
  players: Player[];
  playersLoading: boolean;
  news: NewsItem[];
  newsLoading: boolean;
  newsError: string | null;
  refreshNews: () => Promise<void>;
  refreshMatches: () => Promise<void>;
  notifications: Notification[];
  favoriteTeams: string[];
  toggleFavoriteTeam: (teamId: string) => void;
  markNotificationRead: (id: string) => void;
  unreadCount: number;
}

const AppContext = createContext<AppContextType | null>(null);

// ── Provider ──────────────────────────────────────────────────────────────────

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [favoriteTeams, setFavoriteTeams] = useState<string[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>(INITIAL_NOTIFICATIONS);

  const [matches, setMatches] = useState<Match[]>([]);
  const [matchesLoading, setMatchesLoading] = useState(true);
  const [matchesError, setMatchesError] = useState<string | null>(null);

  const [teams, setTeams] = useState<Team[]>([]);
  const [teamsLoading, setTeamsLoading] = useState(true);

  const [players, setPlayers] = useState<Player[]>(STAR_PLAYERS);
  const [playersLoading, setPlayersLoading] = useState(false);

  const [news, setNews] = useState<NewsItem[]>([]);
  const [newsLoading, setNewsLoading] = useState(false);
  const [newsError, setNewsError] = useState<string | null>(null);

  const refreshMatches = useCallback(async () => {
    setMatchesLoading(true);
    setMatchesError(null);
    try {
      const res = await fetch(apiUrl("/api/matches"));
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as { matches: Match[] };
      if (Array.isArray(data.matches)) setMatches(data.matches);
    } catch {
      setMatchesError("Could not load schedule. Check your connection.");
    } finally {
      setMatchesLoading(false);
    }
  }, []);

  const refreshTeams = useCallback(async () => {
    setTeamsLoading(true);
    try {
      const res = await fetch(apiUrl("/api/teams"));
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as { teams: Team[] };
      if (Array.isArray(data.teams)) setTeams(data.teams);
    } catch {
      // silent
    } finally {
      setTeamsLoading(false);
    }
  }, []);

  const refreshPlayers = useCallback(async () => {
    setPlayersLoading(true);
    try {
      const res = await fetch(apiUrl("/api/players"));
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as { players: Player[] };
      if (Array.isArray(data.players) && data.players.length) setPlayers(data.players);
    } catch {
      // keep STAR_PLAYERS
    } finally {
      setPlayersLoading(false);
    }
  }, []);

  const refreshNews = useCallback(async () => {
    setNewsLoading(true);
    setNewsError(null);
    try {
      const res = await fetch(apiUrl("/api/news"));
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as { articles: NewsItem[] };
      if (Array.isArray(data.articles)) setNews(data.articles);
    } catch {
      setNewsError("Could not load news.");
    } finally {
      setNewsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshMatches();
    refreshTeams();
    refreshPlayers();
    refreshNews();

    const interval = setInterval(refreshMatches, 60_000);
    return () => clearInterval(interval);
  }, []);

  const toggleFavoriteTeam = (teamId: string) =>
    setFavoriteTeams((prev) =>
      prev.includes(teamId) ? prev.filter((id) => id !== teamId) : [...prev, teamId]
    );

  const markNotificationRead = (id: string) =>
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <AppContext.Provider
      value={{
        matches, matchesLoading, matchesError,
        teams, teamsLoading,
        players, playersLoading,
        news, newsLoading, newsError, refreshNews,
        refreshMatches,
        notifications,
        favoriteTeams, toggleFavoriteTeam,
        markNotificationRead,
        unreadCount,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
