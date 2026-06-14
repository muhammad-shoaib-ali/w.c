// ESPN public API client for FIFA World Cup 2026
// No API key required

const ESPN_BASE = "https://site.api.espn.com/apis/site/v2/sports/soccer/fifa.world";

// ── Static group mapping (from official FIFA WC 2026 draw) ────────────────────
const GROUP_MAP: Record<string, string> = {
  MEX: "A", RSA: "A", KOR: "A", CZE: "A",
  CAN: "B", BIH: "B", QAT: "B", SUI: "B",
  USA: "C", PAR: "C", AUS: "C", TUR: "C",
  BRA: "D", MAR: "D", SCO: "D", HAI: "D",
  GER: "E", CUW: "E", CIV: "E", ECU: "E",
  NED: "F", JPN: "F", SWE: "F", TUN: "F",
  ESP: "G", CPV: "G", KSA: "G", URU: "G",
  BEL: "H", EGY: "H", IRN: "H", NZL: "H",
  FRA: "I", SEN: "I", NOR: "I", IRQ: "I",
  ARG: "J", ALG: "J", AUT: "J", JOR: "J",
  POR: "K", COD: "K", UZB: "K", COL: "K",
  ENG: "L", CRO: "L", GHA: "L", PAN: "L",
};

// ── ISO2 flag codes ───────────────────────────────────────────────────────────
const FLAG_MAP: Record<string, string> = {
  MEX: "mx", RSA: "za", KOR: "kr", CZE: "cz",
  CAN: "ca", BIH: "ba", QAT: "qa", SUI: "ch",
  USA: "us", PAR: "py", AUS: "au", TUR: "tr",
  BRA: "br", MAR: "ma", SCO: "gb-sct", HAI: "ht",
  GER: "de", CUW: "cw", CIV: "ci", ECU: "ec",
  NED: "nl", JPN: "jp", SWE: "se", TUN: "tn",
  ESP: "es", CPV: "cv", KSA: "sa", URU: "uy",
  BEL: "be", EGY: "eg", IRN: "ir", NZL: "nz",
  FRA: "fr", SEN: "sn", NOR: "no", IRQ: "iq",
  ARG: "ar", ALG: "dz", AUT: "at", JOR: "jo",
  POR: "pt", COD: "cd", UZB: "uz", COL: "co",
  ENG: "gb-eng", CRO: "hr", GHA: "gh", PAN: "pa",
};

// ── FIFA rankings (approximate) ───────────────────────────────────────────────
const RANK_MAP: Record<string, number> = {
  ARG: 1, FRA: 2, ESP: 3, ENG: 4, BRA: 5, POR: 6,
  NED: 7, BEL: 8, GER: 9, URU: 10, COL: 11, USA: 13,
  MEX: 15, JPN: 17, MAR: 14, KOR: 23, AUS: 24, SWE: 26,
  CRO: 10, SUI: 19, TUR: 28, NOR: 30, SEN: 18, IRN: 22,
  DEN: 26, CZE: 33, ECU: 31, GHA: 42, NZL: 97, QAT: 37,
  HAI: 82, BIH: 50, SCO: 35, CUW: 85, PAR: 47,
  CPV: 60, IRQ: 55, ALG: 34, JOR: 68, COD: 38, UZB: 72,
  RSA: 62, CAN: 48, CIV: 35, TUN: 40, EGY: 33,
  PAN: 38, KSA: 56,
};

// ── Coach map ─────────────────────────────────────────────────────────────────
const COACH_MAP: Record<string, string> = {
  ARG: "Lionel Scaloni", FRA: "Didier Deschamps", ESP: "Luis de la Fuente",
  ENG: "Gareth Southgate", BRA: "Dorival Júnior", POR: "Roberto Martínez",
  NED: "Ronald Koeman", BEL: "Domenico Tedesco", GER: "Julian Nagelsmann",
  URU: "Marcelo Bielsa", COL: "Néstor Lorenzo", USA: "Gregg Berhalter",
  MEX: "Javier Aguirre", JPN: "Hajime Moriyasu", MAR: "Walid Regragui",
  KOR: "Hong Myung-bo", AUS: "Tony Popovic", SWE: "Jon Dahl Tomasson",
  CRO: "Zlatko Dalić", SUI: "Murat Yakın", TUR: "Vincenzo Montella",
  NOR: "Ståle Solbakken", SEN: "Aliou Cissé", IRN: "Amir Ghalenoei",
  CZE: "Ivan Hašek", ECU: "Sebastián Beccacece", GHA: "Otto Addo",
  NZL: "Darren Bazeley", QAT: "Marquez López", HAI: "Marc Collat",
  BIH: "Sergej Barbarez", SCO: "Steve Clarke", CUW: "Arsène Charles",
  PAR: "Daniel Garnero", CPV: "Pedro Brito", IRQ: "Jesús Casas",
  ALG: "Vladimir Petkovic", JOR: "Hussein Ammouta", COD: "Sébastien Desabre",
  UZB: "Srecko Katanec", RSA: "Hugo Broos", CAN: "Jesse Marsch",
  CIV: "Emerse Faé", TUN: "Faouzi Benzarti", EGY: "Hossam Hassan",
  PAN: "Thomas Christiansen", KSA: "Roberto Mancini",
};

export interface EspnTeam {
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
  logoUrl: string;
}

export interface EspnMatch {
  id: string;
  teamA: EspnTeam;
  teamB: EspnTeam;
  scoreA: number;
  scoreB: number;
  status: "live" | "upcoming" | "finished";
  minute?: number;
  displayClock?: string;
  date: string;
  time: string;
  stadium: string;
  city: string;
  country: string;
  group: string;
  broadcast: string;
  events: any[];
  possessionA: number;
  shotsA: number;
  shotsB: number;
  cornersA: number;
  cornersB: number;
}

// ── Cache ─────────────────────────────────────────────────────────────────────
interface CacheEntry<T> {
  data: T;
  ts: number;
}
const cache: Record<string, CacheEntry<any>> = {};

function getCached<T>(key: string, ttlMs: number): T | null {
  const entry = cache[key];
  if (entry && Date.now() - entry.ts < ttlMs) return entry.data as T;
  return null;
}
function setCached<T>(key: string, data: T) {
  cache[key] = { data, ts: Date.now() };
}

// ── ESPN status → our status ──────────────────────────────────────────────────
function mapStatus(espnStatusName: string): "live" | "upcoming" | "finished" {
  const name = espnStatusName.toUpperCase();
  if (name.includes("IN_PROGRESS") || name.includes("HALFTIME") || name.includes("EXTRA_TIME") || name.includes("PENALTY")) return "live";
  if (name.includes("FINAL") || name.includes("FULL_TIME") || name.includes("COMPLETED")) return "finished";
  return "upcoming";
}

// ── Build team from ESPN competitor ───────────────────────────────────────────
function buildTeamFromCompetitor(comp: any): EspnTeam {
  const t = comp.team;
  const code = t.abbreviation;
  const color = `#${t.color || "1a1a2e"}`;
  const altColor = t.alternateColor || "ffffff";
  const textColor = `#${altColor}`;

  return {
    id: code.toLowerCase(),
    name: t.displayName || t.name,
    code,
    flag: FLAG_MAP[code] || code.toLowerCase(),
    color,
    textColor,
    rank: RANK_MAP[code] || 99,
    group: `Group ${GROUP_MAP[code] || "?"}`,
    points: 0,
    played: 0,
    won: 0,
    drawn: 0,
    lost: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    coach: COACH_MAP[code] || "TBD",
    wonWorldCups: ["BRA", "GER", "ARG", "ITA", "FRA", "URU", "ENG", "ESP"].includes(code)
      ? (({ BRA: 5, GER: 4, ARG: 3, ITA: 4, FRA: 2, URU: 2, ENG: 1, ESP: 1 } as Record<string, number>)[code] ?? 0)
      : 0,
    logoUrl: t.logo || `https://a.espncdn.com/i/teamlogos/soccer/500/${t.id}.png`,
  };
}

// ── Transform ESPN event → EspnMatch ─────────────────────────────────────────
function transformEvent(event: any): EspnMatch | null {
  const comp = event.competitions?.[0];
  if (!comp) return null;

  const homeComp = comp.competitors?.find((c: any) => c.homeAway === "home");
  const awayComp = comp.competitors?.find((c: any) => c.homeAway === "away");
  if (!homeComp || !awayComp) return null;

  const statusType = comp.status?.type;
  const statusName = statusType?.name || "STATUS_SCHEDULED";
  const status = mapStatus(statusName);
  const clock = comp.status?.clock || 0;
  const displayClock = comp.status?.displayClock || "";

  const teamA = buildTeamFromCompetitor(homeComp);
  const teamB = buildTeamFromCompetitor(awayComp);

  const dateObj = new Date(event.date);
  const dateStr = dateObj.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const timeStr = dateObj.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "America/New_York" });

  const venue = comp.venue;
  const broadcast = comp.geoBroadcasts
    ?.filter((b: any) => b.lang === "en")
    .map((b: any) => b.media?.shortName)
    .filter(Boolean)
    .join(", ") || "";

  const codeA = homeComp.team.abbreviation;
  const groupLetter = GROUP_MAP[codeA] || "";
  const groupLabel = groupLetter ? `Group ${groupLetter}` : "Round of 32+";

  return {
    id: event.id,
    teamA,
    teamB,
    scoreA: status !== "upcoming" ? parseInt(homeComp.score || "0", 10) : 0,
    scoreB: status !== "upcoming" ? parseInt(awayComp.score || "0", 10) : 0,
    status,
    minute: status === "live" ? Math.round(clock) : undefined,
    displayClock: status === "live" ? displayClock : undefined,
    date: dateStr,
    time: timeStr + " ET",
    stadium: venue?.fullName || "",
    city: venue?.address?.city || "",
    country: venue?.address?.country || "",
    group: groupLabel,
    broadcast,
    events: [],
    possessionA: 50,
    shotsA: 0,
    shotsB: 0,
    cornersA: 0,
    cornersB: 0,
  };
}

// ── Public API ────────────────────────────────────────────────────────────────

export async function fetchSchedule(startDate: string, endDate: string): Promise<EspnMatch[]> {
  const key = `schedule:${startDate}:${endDate}`;
  const hasLive = await checkHasLive();
  const ttl = hasLive ? 30_000 : 5 * 60_000;
  const cached = getCached<EspnMatch[]>(key, ttl);
  if (cached) return cached;

  const url = `${ESPN_BASE}/scoreboard?dates=${startDate}-${endDate}&limit=200`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`ESPN schedule ${res.status}`);
  const data = await res.json() as { events?: any[] };

  const matches = (data.events || [])
    .map(transformEvent)
    .filter((m): m is EspnMatch => m !== null);

  setCached(key, matches);
  return matches;
}

export async function fetchToday(): Promise<EspnMatch[]> {
  const key = "today";
  const cached = getCached<EspnMatch[]>(key, 30_000);
  if (cached) return cached;

  const res = await fetch(`${ESPN_BASE}/scoreboard`);
  if (!res.ok) throw new Error(`ESPN today ${res.status}`);
  const data = await res.json() as { events?: any[] };

  const matches = (data.events || [])
    .map(transformEvent)
    .filter((m): m is EspnMatch => m !== null);

  setCached(key, matches);
  return matches;
}

async function checkHasLive(): Promise<boolean> {
  try {
    const res = await fetch(`${ESPN_BASE}/scoreboard`);
    if (!res.ok) return false;
    const data = await res.json() as { events?: any[] };
    return (data.events || []).some((e: any) => mapStatus(e.competitions?.[0]?.status?.type?.name || "") === "live");
  } catch {
    return false;
  }
}

export async function fetchAllGroupStage(): Promise<EspnMatch[]> {
  return fetchSchedule("20260611", "20260703");
}

export async function fetchTeams(): Promise<EspnTeam[]> {
  const key = "teams";
  const cached = getCached<EspnTeam[]>(key, 60 * 60_000); // 1h cache
  if (cached) return cached;

  const res = await fetch(`${ESPN_BASE}/teams?limit=100`);
  if (!res.ok) throw new Error(`ESPN teams ${res.status}`);
  const data = await res.json() as any;

  const rawTeams: any[] = data.sports?.[0]?.leagues?.[0]?.teams || [];
  const teams: EspnTeam[] = rawTeams.map(({ team: t }: any) => {
    const code = t.abbreviation;
    const color = `#${t.color || "1a1a2e"}`;
    const textColor = `#${t.alternateColor || "ffffff"}`;
    return {
      id: code.toLowerCase(),
      name: t.displayName,
      code,
      flag: FLAG_MAP[code] || code.toLowerCase(),
      color,
      textColor,
      rank: RANK_MAP[code] || 99,
      group: `Group ${GROUP_MAP[code] || "?"}`,
      points: 0, played: 0, won: 0, drawn: 0, lost: 0,
      goalsFor: 0, goalsAgainst: 0,
      coach: COACH_MAP[code] || "TBD",
      wonWorldCups: (({ BRA: 5, GER: 4, ARG: 3, ITA: 4, FRA: 2, URU: 2, ENG: 1, ESP: 1 } as Record<string, number>)[code] ?? 0),
      logoUrl: t.logos?.[0]?.href || `https://a.espncdn.com/i/teamlogos/soccer/500/${t.id}.png`,
    };
  });

  setCached(key, teams);
  return teams;
}

export function buildLiveContext(matches: EspnMatch[]): string {
  const live = matches.filter((m) => m.status === "live");
  const finished = matches.filter((m) => m.status === "finished").slice(-5);
  const upcoming = matches.filter((m) => m.status === "upcoming").slice(0, 6);

  const liveStr = live.length
    ? live.map((m) => `${m.teamA.name} ${m.scoreA}–${m.scoreB} ${m.teamB.name} (${m.displayClock || m.minute + "'"})`).join("; ")
    : "No matches currently live";

  const finishedStr = finished.length
    ? finished.map((m) => `${m.teamA.name} ${m.scoreA}–${m.scoreB} ${m.teamB.name} (${m.date}, ${m.group})`).join("; ")
    : "No finished matches yet";

  const upcomingStr = upcoming.map((m) => `${m.teamA.name} vs ${m.teamB.name} — ${m.date} ${m.time} at ${m.stadium}, ${m.city}`).join("; ");

  return `LIVE: ${liveStr}
RECENT RESULTS: ${finishedStr}
NEXT FIXTURES: ${upcomingStr}`;
}
