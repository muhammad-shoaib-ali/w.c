const BASE_URL = "https://api.football-data.org/v4";

function getHeaders(): Record<string, string> {
  const key = process.env["FOOTBALL_DATA_API_KEY"];
  if (!key) throw new Error("FOOTBALL_DATA_API_KEY not set");
  return { "X-Auth-Token": key };
}

export interface FDPlayer {
  id: number;
  name: string;
  firstName: string;
  lastName: string;
  position: string;
  dateOfBirth: string | null;
  nationality: string | null;
  shirtNumber: number | null;
  age: number | null;
}

export interface FDTeam {
  id: number;
  name: string;
  shortName: string;
  tla: string;
  crest: string;
  clubColors: string;
  players: FDPlayer[];
}

interface SquadCache {
  data: FDTeam[];
  ts: number;
}

let squadsCache: SquadCache | null = null;
const CACHE_TTL = 30 * 60 * 1000;

function calcAge(dob: string | null): number | null {
  if (!dob) return null;
  const birth = new Date(dob);
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const m = now.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--;
  return age;
}

function normalizePosition(pos: string | null | undefined): string {
  if (!pos) return "Unknown";
  const map: Record<string, string> = {
    Goalkeeper: "Goalkeeper",
    Defence: "Defender",
    Defender: "Defender",
    Midfield: "Midfielder",
    Midfielder: "Midfielder",
    Offence: "Forward",
    Forward: "Forward",
    Attacker: "Forward",
  };
  return map[pos] ?? pos;
}

function splitName(full: string): { firstName: string; lastName: string } {
  const parts = full.trim().split(/\s+/);
  if (parts.length === 1) return { firstName: parts[0], lastName: "" };
  const lastName = parts[parts.length - 1];
  const firstName = parts.slice(0, -1).join(" ");
  return { firstName, lastName };
}

export async function fetchAllSquads(): Promise<FDTeam[]> {
  if (squadsCache && Date.now() - squadsCache.ts < CACHE_TTL) {
    return squadsCache.data;
  }

  const res = await fetch(`${BASE_URL}/competitions/WC/teams?season=2026`, {
    headers: getHeaders(),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`football-data.org HTTP ${res.status}: ${text.slice(0, 200)}`);
  }

  const data = (await res.json()) as {
    teams?: {
      id: number;
      name: string;
      shortName?: string;
      tla: string;
      crest?: string;
      crestUrl?: string;
      clubColors?: string;
      squad?: {
        id: number;
        name: string;
        position?: string | null;
        dateOfBirth?: string | null;
        nationality?: string | null;
        shirtNumber?: number | null;
      }[];
    }[];
  };

  const teams: FDTeam[] = (data.teams ?? []).map((t) => {
    const players: FDPlayer[] = (t.squad ?? []).map((p) => {
      const { firstName, lastName } = splitName(p.name ?? "");
      return {
        id: p.id,
        name: p.name ?? "",
        firstName,
        lastName,
        position: normalizePosition(p.position),
        dateOfBirth: p.dateOfBirth ?? null,
        nationality: p.nationality ?? null,
        shirtNumber: p.shirtNumber ?? null,
        age: calcAge(p.dateOfBirth ?? null),
      };
    });

    players.sort((a, b) => {
      const posOrder: Record<string, number> = {
        Goalkeeper: 0,
        Defender: 1,
        Midfielder: 2,
        Forward: 3,
        Unknown: 4,
      };
      const pa = posOrder[a.position] ?? 4;
      const pb = posOrder[b.position] ?? 4;
      if (pa !== pb) return pa - pb;
      return (a.shirtNumber ?? 99) - (b.shirtNumber ?? 99);
    });

    return {
      id: t.id,
      name: t.name,
      shortName: t.shortName ?? t.name,
      tla: t.tla,
      crest: t.crest ?? t.crestUrl ?? "",
      clubColors: t.clubColors ?? "",
      players,
    };
  });

  squadsCache = { data: teams, ts: Date.now() };
  return teams;
}

export function clearSquadsCache(): void {
  squadsCache = null;
}
