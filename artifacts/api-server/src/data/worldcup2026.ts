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
  date: string;
  time: string;
  stadium: string;
  city: string;
  group: string;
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

// ── Teams ─────────────────────────────────────────────────────────────────────
export const TEAMS: Team[] = [
  // Group A
  { id: "bra", name: "Brazil", code: "BRA", flag: "br", color: "#009C3B", textColor: "#FFD700", rank: 1, group: "A", points: 6, played: 2, won: 2, drawn: 0, lost: 0, goalsFor: 5, goalsAgainst: 1, coach: "Dorival Júnior", wonWorldCups: 5 },
  { id: "arg", name: "Argentina", code: "ARG", flag: "ar", color: "#74ACDF", textColor: "#FFFFFF", rank: 2, group: "A", points: 3, played: 2, won: 1, drawn: 0, lost: 1, goalsFor: 3, goalsAgainst: 3, coach: "Lionel Scaloni", wonWorldCups: 3 },
  { id: "chl", name: "Chile", code: "CHI", flag: "cl", color: "#D52B1E", textColor: "#FFFFFF", rank: 29, group: "A", points: 0, played: 2, won: 0, drawn: 0, lost: 2, goalsFor: 1, goalsAgainst: 4, coach: "Ricardo Gareca", wonWorldCups: 0 },
  { id: "sau", name: "Saudi Arabia", code: "KSA", flag: "sa", color: "#006C35", textColor: "#FFFFFF", rank: 56, group: "A", points: 0, played: 2, won: 0, drawn: 0, lost: 2, goalsFor: 0, goalsAgainst: 6, coach: "Roberto Mancini", wonWorldCups: 0 },

  // Group B
  { id: "fra", name: "France", code: "FRA", flag: "fr", color: "#002395", textColor: "#FFFFFF", rank: 3, group: "B", points: 4, played: 2, won: 1, drawn: 1, lost: 0, goalsFor: 4, goalsAgainst: 2, coach: "Didier Deschamps", wonWorldCups: 2 },
  { id: "ger", name: "Germany", code: "GER", flag: "de", color: "#333333", textColor: "#FFFFFF", rank: 12, group: "B", points: 1, played: 2, won: 0, drawn: 1, lost: 1, goalsFor: 2, goalsAgainst: 4, coach: "Julian Nagelsmann", wonWorldCups: 4 },
  { id: "civ", name: "Ivory Coast", code: "CIV", flag: "ci", color: "#F77F00", textColor: "#FFFFFF", rank: 35, group: "B", points: 3, played: 2, won: 1, drawn: 0, lost: 1, goalsFor: 2, goalsAgainst: 2, coach: "Emerse Faé", wonWorldCups: 0 },
  { id: "aus", name: "Australia", code: "AUS", flag: "au", color: "#00843D", textColor: "#FFD700", rank: 24, group: "B", points: 1, played: 2, won: 0, drawn: 1, lost: 1, goalsFor: 1, goalsAgainst: 3, coach: "Tony Popovic", wonWorldCups: 0 },

  // Group C
  { id: "esp", name: "Spain", code: "ESP", flag: "es", color: "#C60B1E", textColor: "#FFD700", rank: 5, group: "C", points: 6, played: 2, won: 2, drawn: 0, lost: 0, goalsFor: 6, goalsAgainst: 0, coach: "Luis de la Fuente", wonWorldCups: 1 },
  { id: "eng", name: "England", code: "ENG", flag: "gb-eng", color: "#CF091F", textColor: "#FFFFFF", rank: 4, group: "C", points: 0, played: 2, won: 0, drawn: 0, lost: 2, goalsFor: 0, goalsAgainst: 6, coach: "Gareth Southgate", wonWorldCups: 1 },
  { id: "cro", name: "Croatia", code: "CRO", flag: "hr", color: "#FF0000", textColor: "#FFFFFF", rank: 10, group: "C", points: 3, played: 2, won: 1, drawn: 0, lost: 1, goalsFor: 3, goalsAgainst: 3, coach: "Zlatko Dalić", wonWorldCups: 0 },
  { id: "per", name: "Peru", code: "PER", flag: "pe", color: "#D91023", textColor: "#FFFFFF", rank: 44, group: "C", points: 0, played: 2, won: 0, drawn: 0, lost: 2, goalsFor: 0, goalsAgainst: 6, coach: "Jorge Fossati", wonWorldCups: 0 },

  // Group D
  { id: "por", name: "Portugal", code: "POR", flag: "pt", color: "#006600", textColor: "#FFD700", rank: 6, group: "D", points: 4, played: 2, won: 1, drawn: 1, lost: 0, goalsFor: 3, goalsAgainst: 1, coach: "Roberto Martínez", wonWorldCups: 0 },
  { id: "ned", name: "Netherlands", code: "NED", flag: "nl", color: "#FF6B00", textColor: "#FFFFFF", rank: 7, group: "D", points: 3, played: 2, won: 1, drawn: 0, lost: 1, goalsFor: 2, goalsAgainst: 2, coach: "Ronald Koeman", wonWorldCups: 0 },
  { id: "col", name: "Colombia", code: "COL", flag: "co", color: "#FCD116", textColor: "#003087", rank: 16, group: "D", points: 3, played: 2, won: 1, drawn: 0, lost: 1, goalsFor: 3, goalsAgainst: 2, coach: "Néstor Lorenzo", wonWorldCups: 0 },
  { id: "irn", name: "Iran", code: "IRN", flag: "ir", color: "#239F40", textColor: "#FFFFFF", rank: 22, group: "D", points: 0, played: 2, won: 0, drawn: 0, lost: 2, goalsFor: 0, goalsAgainst: 5, coach: "Amir Ghalenoei", wonWorldCups: 0 },

  // Group E
  { id: "usa", name: "USA", code: "USA", flag: "us", color: "#002868", textColor: "#FFFFFF", rank: 11, group: "E", points: 3, played: 1, won: 1, drawn: 0, lost: 0, goalsFor: 3, goalsAgainst: 0, coach: "Gregg Berhalter", wonWorldCups: 0 },
  { id: "mex", name: "Mexico", code: "MEX", flag: "mx", color: "#006847", textColor: "#FFFFFF", rank: 15, group: "E", points: 0, played: 1, won: 0, drawn: 0, lost: 1, goalsFor: 0, goalsAgainst: 3, coach: "Javier Aguirre", wonWorldCups: 0 },
  { id: "can", name: "Canada", code: "CAN", flag: "ca", color: "#FF0000", textColor: "#FFFFFF", rank: 20, group: "E", points: 0, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, coach: "Jesse Marsch", wonWorldCups: 0 },
  { id: "pan", name: "Panama", code: "PAN", flag: "pa", color: "#005293", textColor: "#FFFFFF", rank: 38, group: "E", points: 0, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, coach: "Thomas Christiansen", wonWorldCups: 0 },

  // Group F
  { id: "jpn", name: "Japan", code: "JPN", flag: "jp", color: "#BC002D", textColor: "#FFFFFF", rank: 17, group: "F", points: 3, played: 1, won: 1, drawn: 0, lost: 0, goalsFor: 2, goalsAgainst: 1, coach: "Hajime Moriyasu", wonWorldCups: 0 },
  { id: "mar", name: "Morocco", code: "MAR", flag: "ma", color: "#C1272D", textColor: "#FFFFFF", rank: 14, group: "F", points: 0, played: 1, won: 0, drawn: 0, lost: 1, goalsFor: 1, goalsAgainst: 2, coach: "Walid Regragui", wonWorldCups: 0 },
  { id: "sen", name: "Senegal", code: "SEN", flag: "sn", color: "#00853F", textColor: "#FFD700", rank: 18, group: "F", points: 0, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, coach: "Aliou Cissé", wonWorldCups: 0 },
  { id: "kor", name: "South Korea", code: "KOR", flag: "kr", color: "#CD2E3A", textColor: "#FFFFFF", rank: 23, group: "F", points: 0, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, coach: "Hong Myung-bo", wonWorldCups: 0 },

  // Group G
  { id: "bel", name: "Belgium", code: "BEL", flag: "be", color: "#000000", textColor: "#FFD700", rank: 9, group: "G", points: 0, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, coach: "Domenico Tedesco", wonWorldCups: 0 },
  { id: "uru", name: "Uruguay", code: "URU", flag: "uy", color: "#5EB6E4", textColor: "#FFFFFF", rank: 13, group: "G", points: 0, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, coach: "Marcelo Bielsa", wonWorldCups: 2 },
  { id: "gha", name: "Ghana", code: "GHA", flag: "gh", color: "#006B3F", textColor: "#FCD116", rank: 42, group: "G", points: 0, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, coach: "Otto Addo", wonWorldCups: 0 },
  { id: "crc", name: "Costa Rica", code: "CRC", flag: "cr", color: "#002B7F", textColor: "#FFFFFF", rank: 39, group: "G", points: 0, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, coach: "Gustavo Alfaro", wonWorldCups: 0 },

  // Group H
  { id: "ita", name: "Italy", code: "ITA", flag: "it", color: "#003399", textColor: "#FFFFFF", rank: 8, group: "H", points: 0, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, coach: "Luciano Spalletti", wonWorldCups: 4 },
  { id: "pol", name: "Poland", code: "POL", flag: "pl", color: "#DC143C", textColor: "#FFFFFF", rank: 25, group: "H", points: 0, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, coach: "Michał Probierz", wonWorldCups: 0 },
  { id: "cmr", name: "Cameroon", code: "CMR", flag: "cm", color: "#007A5E", textColor: "#FFD700", rank: 43, group: "H", points: 0, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, coach: "Marc Brys", wonWorldCups: 0 },
  { id: "ecu", name: "Ecuador", code: "ECU", flag: "ec", color: "#FFD100", textColor: "#034EA2", rank: 31, group: "H", points: 0, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, coach: "Sebastián Beccacece", wonWorldCups: 0 },

  // Group I
  { id: "sui", name: "Switzerland", code: "SUI", flag: "ch", color: "#FF0000", textColor: "#FFFFFF", rank: 19, group: "I", points: 0, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, coach: "Murat Yakın", wonWorldCups: 0 },
  { id: "srb", name: "Serbia", code: "SRB", flag: "rs", color: "#C6363C", textColor: "#FFFFFF", rank: 21, group: "I", points: 0, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, coach: "Dragan Stojković", wonWorldCups: 0 },
  { id: "alg", name: "Algeria", code: "ALG", flag: "dz", color: "#006233", textColor: "#FFFFFF", rank: 34, group: "I", points: 0, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, coach: "Djamel Belmadi", wonWorldCups: 0 },
  { id: "hon", name: "Honduras", code: "HON", flag: "hn", color: "#002D9E", textColor: "#FFFFFF", rank: 61, group: "I", points: 0, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, coach: "Reinaldo Rueda", wonWorldCups: 0 },

  // Group J
  { id: "den", name: "Denmark", code: "DEN", flag: "dk", color: "#C60C30", textColor: "#FFFFFF", rank: 26, group: "J", points: 0, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, coach: "Brian Riemer", wonWorldCups: 0 },
  { id: "tur", name: "Turkey", code: "TUR", flag: "tr", color: "#E30A17", textColor: "#FFFFFF", rank: 28, group: "J", points: 0, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, coach: "Vincenzo Montella", wonWorldCups: 0 },
  { id: "jam", name: "Jamaica", code: "JAM", flag: "jm", color: "#000000", textColor: "#FFD700", rank: 55, group: "J", points: 0, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, coach: "Heimir Hallgrímsson", wonWorldCups: 0 },
  { id: "nzl", name: "New Zealand", code: "NZL", flag: "nz", color: "#000000", textColor: "#FFFFFF", rank: 97, group: "J", points: 0, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, coach: "Darren Bazeley", wonWorldCups: 0 },

  // Group K
  { id: "wal", name: "Wales", code: "WAL", flag: "gb-wls", color: "#C8102E", textColor: "#FFFFFF", rank: 27, group: "K", points: 0, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, coach: "Craig Bellamy", wonWorldCups: 0 },
  { id: "nga", name: "Nigeria", code: "NGA", flag: "ng", color: "#008751", textColor: "#FFFFFF", rank: 30, group: "K", points: 0, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, coach: "Finidi George", wonWorldCups: 0 },
  { id: "par", name: "Paraguay", code: "PAR", flag: "py", color: "#D52B1E", textColor: "#FFFFFF", rank: 47, group: "K", points: 0, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, coach: "Daniel Garnero", wonWorldCups: 0 },
  { id: "idn", name: "Indonesia", code: "IDN", flag: "id", color: "#CE1126", textColor: "#FFFFFF", rank: 130, group: "K", points: 0, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, coach: "Shin Tae-yong", wonWorldCups: 0 },

  // Group L
  { id: "ukr", name: "Ukraine", code: "UKR", flag: "ua", color: "#005BBB", textColor: "#FFD500", rank: 22, group: "L", points: 0, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, coach: "Serhiy Rebrov", wonWorldCups: 0 },
  { id: "egy", name: "Egypt", code: "EGY", flag: "eg", color: "#CE1126", textColor: "#FFFFFF", rank: 33, group: "L", points: 0, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, coach: "Hossam Hassan", wonWorldCups: 0 },
  { id: "bol", name: "Bolivia", code: "BOL", flag: "bo", color: "#D52B1E", textColor: "#FFD700", rank: 79, group: "L", points: 0, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, coach: "Oscar Villegas", wonWorldCups: 0 },
  { id: "ang", name: "Angola", code: "ANG", flag: "ao", color: "#CC0000", textColor: "#FFD700", rank: 112, group: "L", points: 0, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, coach: "Pedro Gonçalves", wonWorldCups: 0 },
];

function teamById(id: string): Team {
  const t = TEAMS.find((t) => t.id === id);
  if (!t) throw new Error(`Team not found: ${id}`);
  return t;
}

// ── Matches ───────────────────────────────────────────────────────────────────
export const MATCHES: Match[] = [
  // ── FINISHED ─────────────────────────────────────────────────────────────
  {
    id: "m1", teamA: teamById("bra"), teamB: teamById("arg"),
    scoreA: 2, scoreB: 1, status: "finished",
    date: "Jun 11, 2026", time: "20:00", stadium: "MetLife Stadium", city: "East Rutherford, NJ", group: "Group A",
    possessionA: 58, shotsA: 14, shotsB: 8, cornersA: 6, cornersB: 3,
    events: [
      { id: "e1", type: "goal", minute: 23, player: "Vinicius Jr.", team: "A", detail: "Left foot finish" },
      { id: "e2", type: "yellowCard", minute: 35, player: "De Paul", team: "B" },
      { id: "e3", type: "goal", minute: 41, player: "L. Messi", team: "B", detail: "Free kick" },
      { id: "e4", type: "goal", minute: 71, player: "Neymar", team: "A", detail: "Header" },
      { id: "e5", type: "redCard", minute: 85, player: "Otamendi", team: "B" },
    ],
  },
  {
    id: "m2", teamA: teamById("chl"), teamB: teamById("sau"),
    scoreA: 2, scoreB: 0, status: "finished",
    date: "Jun 11, 2026", time: "17:00", stadium: "Hard Rock Stadium", city: "Miami, FL", group: "Group A",
    possessionA: 55, shotsA: 10, shotsB: 5, cornersA: 4, cornersB: 2,
    events: [
      { id: "e6", type: "goal", minute: 28, player: "A. Vidal", team: "A" },
      { id: "e7", type: "goal", minute: 67, player: "E. Vargas", team: "A" },
    ],
  },
  {
    id: "m3", teamA: teamById("esp"), teamB: teamById("eng"),
    scoreA: 3, scoreB: 0, status: "finished",
    date: "Jun 12, 2026", time: "20:00", stadium: "AT&T Stadium", city: "Arlington, TX", group: "Group C",
    possessionA: 65, shotsA: 18, shotsB: 5, cornersA: 8, cornersB: 2,
    events: [
      { id: "e8", type: "goal", minute: 11, player: "L. Yamal", team: "A", detail: "Low driven" },
      { id: "e9", type: "goal", minute: 34, player: "A. Morata", team: "A", detail: "Header" },
      { id: "e10", type: "redCard", minute: 55, player: "J. Bellingham", team: "B" },
      { id: "e11", type: "goal", minute: 78, player: "Pedri", team: "A", detail: "Long range" },
    ],
  },
  {
    id: "m4", teamA: teamById("cro"), teamB: teamById("per"),
    scoreA: 2, scoreB: 0, status: "finished",
    date: "Jun 12, 2026", time: "17:00", stadium: "Rose Bowl", city: "Pasadena, CA", group: "Group C",
    possessionA: 52, shotsA: 9, shotsB: 4, cornersA: 5, cornersB: 1,
    events: [
      { id: "e12", type: "goal", minute: 33, player: "I. Perišić", team: "A" },
      { id: "e13", type: "goal", minute: 88, player: "L. Modrić", team: "A", detail: "Penalty" },
    ],
  },
  {
    id: "m5", teamA: teamById("fra"), teamB: teamById("ger"),
    scoreA: 2, scoreB: 2, status: "finished",
    date: "Jun 13, 2026", time: "20:00", stadium: "SoFi Stadium", city: "Inglewood, CA", group: "Group B",
    possessionA: 54, shotsA: 13, shotsB: 11, cornersA: 6, cornersB: 5,
    events: [
      { id: "e14", type: "goal", minute: 12, player: "K. Mbappé", team: "A" },
      { id: "e15", type: "goal", minute: 27, player: "T. Müller", team: "B" },
      { id: "e16", type: "goal", minute: 58, player: "A. Griezmann", team: "A" },
      { id: "e17", type: "goal", minute: 79, player: "K. Havertz", team: "B" },
    ],
  },
  {
    id: "m6", teamA: teamById("civ"), teamB: teamById("aus"),
    scoreA: 1, scoreB: 1, status: "finished",
    date: "Jun 13, 2026", time: "17:00", stadium: "Levi's Stadium", city: "Santa Clara, CA", group: "Group B",
    possessionA: 48, shotsA: 7, shotsB: 8, cornersA: 3, cornersB: 4,
    events: [
      { id: "e18", type: "goal", minute: 45, player: "S. Haller", team: "A" },
      { id: "e19", type: "goal", minute: 71, player: "M. Leckie", team: "B" },
    ],
  },
  {
    id: "m7", teamA: teamById("por"), teamB: teamById("ned"),
    scoreA: 1, scoreB: 1, status: "finished",
    date: "Jun 14, 2026", time: "20:00", stadium: "Lumen Field", city: "Seattle, WA", group: "Group D",
    possessionA: 51, shotsA: 10, shotsB: 9, cornersA: 5, cornersB: 4,
    events: [
      { id: "e20", type: "goal", minute: 38, player: "C. Ronaldo", team: "A", detail: "Penalty" },
      { id: "e21", type: "goal", minute: 62, player: "M. Depay", team: "B" },
    ],
  },
  {
    id: "m8", teamA: teamById("col"), teamB: teamById("irn"),
    scoreA: 2, scoreB: 0, status: "finished",
    date: "Jun 14, 2026", time: "17:00", stadium: "NRG Stadium", city: "Houston, TX", group: "Group D",
    possessionA: 60, shotsA: 12, shotsB: 3, cornersA: 6, cornersB: 1,
    events: [
      { id: "e22", type: "goal", minute: 22, player: "L. Díaz", team: "A" },
      { id: "e23", type: "goal", minute: 55, player: "J. Cuadrado", team: "A" },
    ],
  },
  {
    id: "m9", teamA: teamById("usa"), teamB: teamById("mex"),
    scoreA: 3, scoreB: 0, status: "finished",
    date: "Jun 15, 2026", time: "18:00", stadium: "Estadio Azteca", city: "Mexico City", group: "Group E",
    possessionA: 47, shotsA: 11, shotsB: 9, cornersA: 4, cornersB: 5,
    events: [
      { id: "e24", type: "goal", minute: 14, player: "C. Pulisic", team: "A", detail: "Counter-attack" },
      { id: "e25", type: "yellowCard", minute: 29, player: "E. Álvarez", team: "B" },
      { id: "e26", type: "goal", minute: 51, player: "F. Weah", team: "A" },
      { id: "e27", type: "goal", minute: 83, player: "G. Reyna", team: "A", detail: "Long range" },
    ],
  },
  {
    id: "m10", teamA: teamById("jpn"), teamB: teamById("mar"),
    scoreA: 2, scoreB: 1, status: "finished",
    date: "Jun 16, 2026", time: "15:00", stadium: "Lincoln Financial Field", city: "Philadelphia, PA", group: "Group F",
    possessionA: 44, shotsA: 8, shotsB: 14, cornersA: 3, cornersB: 7,
    events: [
      { id: "e28", type: "goal", minute: 7, player: "Y. Mitoma", team: "A" },
      { id: "e29", type: "goal", minute: 48, player: "H. Ziyech", team: "B" },
      { id: "e30", type: "goal", minute: 90, player: "K. Ueda", team: "A", detail: "Stoppage time" },
    ],
  },
  // Second group stage round
  {
    id: "m11", teamA: teamById("bra"), teamB: teamById("chl"),
    scoreA: 3, scoreB: 1, status: "finished",
    date: "Jun 16, 2026", time: "20:00", stadium: "MetLife Stadium", city: "East Rutherford, NJ", group: "Group A",
    possessionA: 61, shotsA: 16, shotsB: 7, cornersA: 7, cornersB: 2,
    events: [
      { id: "e31", type: "goal", minute: 9, player: "Neymar", team: "A" },
      { id: "e32", type: "goal", minute: 32, player: "A. Sánchez", team: "B" },
      { id: "e33", type: "goal", minute: 55, player: "Vinicius Jr.", team: "A" },
      { id: "e34", type: "goal", minute: 78, player: "Rodrygo", team: "A" },
    ],
  },
  {
    id: "m12", teamA: teamById("arg"), teamB: teamById("sau"),
    scoreA: 2, scoreB: 0, status: "finished",
    date: "Jun 16, 2026", time: "17:00", stadium: "Arrowhead Stadium", city: "Kansas City, MO", group: "Group A",
    possessionA: 66, shotsA: 17, shotsB: 4, cornersA: 9, cornersB: 1,
    events: [
      { id: "e35", type: "goal", minute: 18, player: "L. Messi", team: "A", detail: "Free kick" },
      { id: "e36", type: "goal", minute: 63, player: "L. Martínez", team: "A" },
    ],
  },
  {
    id: "m13", teamA: teamById("esp"), teamB: teamById("cro"),
    scoreA: 2, scoreB: 1, status: "finished",
    date: "Jun 17, 2026", time: "20:00", stadium: "AT&T Stadium", city: "Arlington, TX", group: "Group C",
    possessionA: 58, shotsA: 14, shotsB: 8, cornersA: 6, cornersB: 3,
    events: [
      { id: "e37", type: "goal", minute: 21, player: "L. Yamal", team: "A" },
      { id: "e38", type: "goal", minute: 44, player: "A. Kramarić", team: "B" },
      { id: "e39", type: "goal", minute: 69, player: "A. Morata", team: "A" },
    ],
  },
  {
    id: "m14", teamA: teamById("fra"), teamB: teamById("civ"),
    scoreA: 3, scoreB: 0, status: "finished",
    date: "Jun 17, 2026", time: "17:00", stadium: "Rose Bowl", city: "Pasadena, CA", group: "Group B",
    possessionA: 59, shotsA: 15, shotsB: 5, cornersA: 7, cornersB: 2,
    events: [
      { id: "e40", type: "goal", minute: 15, player: "K. Mbappé", team: "A" },
      { id: "e41", type: "goal", minute: 44, player: "O. Giroud", team: "A" },
      { id: "e42", type: "goal", minute: 77, player: "A. Griezmann", team: "A" },
    ],
  },
  {
    id: "m15", teamA: teamById("por"), teamB: teamById("col"),
    scoreA: 2, scoreB: 1, status: "finished",
    date: "Jun 18, 2026", time: "20:00", stadium: "BC Place", city: "Vancouver, Canada", group: "Group D",
    possessionA: 53, shotsA: 12, shotsB: 9, cornersA: 5, cornersB: 4,
    events: [
      { id: "e43", type: "goal", minute: 31, player: "C. Ronaldo", team: "A" },
      { id: "e44", type: "goal", minute: 50, player: "L. Díaz", team: "B" },
      { id: "e45", type: "goal", minute: 88, player: "B. Fernandes", team: "A", detail: "Penalty" },
    ],
  },

  // ── LIVE ─────────────────────────────────────────────────────────────────
  {
    id: "m-live1", teamA: teamById("ned"), teamB: teamById("irn"),
    scoreA: 2, scoreB: 0, status: "live", minute: 58,
    date: "Jun 18, 2026", time: "17:00", stadium: "NRG Stadium", city: "Houston, TX", group: "Group D",
    possessionA: 67, shotsA: 10, shotsB: 3, cornersA: 5, cornersB: 1,
    events: [
      { id: "elv1", type: "goal", minute: 19, player: "C. Gakpo", team: "A" },
      { id: "elv2", type: "goal", minute: 43, player: "M. Depay", team: "A" },
    ],
  },
  {
    id: "m-live2", teamA: teamById("ger"), teamB: teamById("aus"),
    scoreA: 1, scoreB: 1, status: "live", minute: 34,
    date: "Jun 18, 2026", time: "20:00", stadium: "SoFi Stadium", city: "Inglewood, CA", group: "Group B",
    possessionA: 55, shotsA: 7, shotsB: 5, cornersA: 4, cornersB: 2,
    events: [
      { id: "elv3", type: "goal", minute: 8, player: "F. Wirtz", team: "A" },
      { id: "elv4", type: "goal", minute: 29, player: "M. Leckie", team: "B" },
    ],
  },

  // ── UPCOMING ─────────────────────────────────────────────────────────────
  {
    id: "m-up1", teamA: teamById("eng"), teamB: teamById("cro"),
    scoreA: 0, scoreB: 0, status: "upcoming",
    date: "Jun 19, 2026", time: "17:00", stadium: "Rose Bowl", city: "Pasadena, CA", group: "Group C",
    possessionA: 50, shotsA: 0, shotsB: 0, cornersA: 0, cornersB: 0, events: [],
  },
  {
    id: "m-up2", teamA: teamById("arg"), teamB: teamById("chl"),
    scoreA: 0, scoreB: 0, status: "upcoming",
    date: "Jun 19, 2026", time: "20:00", stadium: "MetLife Stadium", city: "East Rutherford, NJ", group: "Group A",
    possessionA: 50, shotsA: 0, shotsB: 0, cornersA: 0, cornersB: 0, events: [],
  },
  {
    id: "m-up3", teamA: teamById("can"), teamB: teamById("pan"),
    scoreA: 0, scoreB: 0, status: "upcoming",
    date: "Jun 20, 2026", time: "15:00", stadium: "BMO Field", city: "Toronto, Canada", group: "Group E",
    possessionA: 50, shotsA: 0, shotsB: 0, cornersA: 0, cornersB: 0, events: [],
  },
  {
    id: "m-up4", teamA: teamById("usa"), teamB: teamById("can"),
    scoreA: 0, scoreB: 0, status: "upcoming",
    date: "Jun 20, 2026", time: "20:00", stadium: "Levi's Stadium", city: "Santa Clara, CA", group: "Group E",
    possessionA: 50, shotsA: 0, shotsB: 0, cornersA: 0, cornersB: 0, events: [],
  },
  {
    id: "m-up5", teamA: teamById("jpn"), teamB: teamById("sen"),
    scoreA: 0, scoreB: 0, status: "upcoming",
    date: "Jun 21, 2026", time: "15:00", stadium: "Arrowhead Stadium", city: "Kansas City, MO", group: "Group F",
    possessionA: 50, shotsA: 0, shotsB: 0, cornersA: 0, cornersB: 0, events: [],
  },
  {
    id: "m-up6", teamA: teamById("mar"), teamB: teamById("kor"),
    scoreA: 0, scoreB: 0, status: "upcoming",
    date: "Jun 21, 2026", time: "18:00", stadium: "Lincoln Financial Field", city: "Philadelphia, PA", group: "Group F",
    possessionA: 50, shotsA: 0, shotsB: 0, cornersA: 0, cornersB: 0, events: [],
  },
  {
    id: "m-up7", teamA: teamById("bel"), teamB: teamById("uru"),
    scoreA: 0, scoreB: 0, status: "upcoming",
    date: "Jun 22, 2026", time: "20:00", stadium: "AT&T Stadium", city: "Arlington, TX", group: "Group G",
    possessionA: 50, shotsA: 0, shotsB: 0, cornersA: 0, cornersB: 0, events: [],
  },
  {
    id: "m-up8", teamA: teamById("gha"), teamB: teamById("crc"),
    scoreA: 0, scoreB: 0, status: "upcoming",
    date: "Jun 22, 2026", time: "17:00", stadium: "Hard Rock Stadium", city: "Miami, FL", group: "Group G",
    possessionA: 50, shotsA: 0, shotsB: 0, cornersA: 0, cornersB: 0, events: [],
  },
  {
    id: "m-up9", teamA: teamById("ita"), teamB: teamById("pol"),
    scoreA: 0, scoreB: 0, status: "upcoming",
    date: "Jun 23, 2026", time: "20:00", stadium: "Estadio AKRON", city: "Guadalajara, Mexico", group: "Group H",
    possessionA: 50, shotsA: 0, shotsB: 0, cornersA: 0, cornersB: 0, events: [],
  },
  {
    id: "m-up10", teamA: teamById("cmr"), teamB: teamById("ecu"),
    scoreA: 0, scoreB: 0, status: "upcoming",
    date: "Jun 23, 2026", time: "17:00", stadium: "Estadio BBVA", city: "Monterrey, Mexico", group: "Group H",
    possessionA: 50, shotsA: 0, shotsB: 0, cornersA: 0, cornersB: 0, events: [],
  },
  {
    id: "m-up11", teamA: teamById("sui"), teamB: teamById("srb"),
    scoreA: 0, scoreB: 0, status: "upcoming",
    date: "Jun 24, 2026", time: "18:00", stadium: "Lumen Field", city: "Seattle, WA", group: "Group I",
    possessionA: 50, shotsA: 0, shotsB: 0, cornersA: 0, cornersB: 0, events: [],
  },
  {
    id: "m-up12", teamA: teamById("den"), teamB: teamById("tur"),
    scoreA: 0, scoreB: 0, status: "upcoming",
    date: "Jun 25, 2026", time: "20:00", stadium: "MetLife Stadium", city: "East Rutherford, NJ", group: "Group J",
    possessionA: 50, shotsA: 0, shotsB: 0, cornersA: 0, cornersB: 0, events: [],
  },
  {
    id: "m-up13", teamA: teamById("wal"), teamB: teamById("nga"),
    scoreA: 0, scoreB: 0, status: "upcoming",
    date: "Jun 25, 2026", time: "17:00", stadium: "NRG Stadium", city: "Houston, TX", group: "Group K",
    possessionA: 50, shotsA: 0, shotsB: 0, cornersA: 0, cornersB: 0, events: [],
  },
  {
    id: "m-up14", teamA: teamById("ukr"), teamB: teamById("egy"),
    scoreA: 0, scoreB: 0, status: "upcoming",
    date: "Jun 26, 2026", time: "20:00", stadium: "BC Place", city: "Vancouver, Canada", group: "Group L",
    possessionA: 50, shotsA: 0, shotsB: 0, cornersA: 0, cornersB: 0, events: [],
  },
  // Group stage final matchdays
  {
    id: "m-up15", teamA: teamById("bra"), teamB: teamById("sau"),
    scoreA: 0, scoreB: 0, status: "upcoming",
    date: "Jun 28, 2026", time: "20:00", stadium: "Hard Rock Stadium", city: "Miami, FL", group: "Group A",
    possessionA: 50, shotsA: 0, shotsB: 0, cornersA: 0, cornersB: 0, events: [],
  },
  {
    id: "m-up16", teamA: teamById("arg"), teamB: teamById("bra"),
    scoreA: 0, scoreB: 0, status: "upcoming",
    date: "Jun 30, 2026", time: "20:00", stadium: "MetLife Stadium", city: "East Rutherford, NJ", group: "Group A",
    possessionA: 50, shotsA: 0, shotsB: 0, cornersA: 0, cornersB: 0, events: [],
  },
  {
    id: "m-up17", teamA: teamById("fra"), teamB: teamById("ger"),
    scoreA: 0, scoreB: 0, status: "upcoming",
    date: "Jun 30, 2026", time: "17:00", stadium: "Rose Bowl", city: "Pasadena, CA", group: "Group B",
    possessionA: 50, shotsA: 0, shotsB: 0, cornersA: 0, cornersB: 0, events: [],
  },
  {
    id: "m-up18", teamA: teamById("esp"), teamB: teamById("eng"),
    scoreA: 0, scoreB: 0, status: "upcoming",
    date: "Jul 1, 2026", time: "20:00", stadium: "SoFi Stadium", city: "Inglewood, CA", group: "Group C",
    possessionA: 50, shotsA: 0, shotsB: 0, cornersA: 0, cornersB: 0, events: [],
  },
  {
    id: "m-up19", teamA: teamById("por"), teamB: teamById("ned"),
    scoreA: 0, scoreB: 0, status: "upcoming",
    date: "Jul 1, 2026", time: "17:00", stadium: "AT&T Stadium", city: "Arlington, TX", group: "Group D",
    possessionA: 50, shotsA: 0, shotsB: 0, cornersA: 0, cornersB: 0, events: [],
  },
  {
    id: "m-up20", teamA: teamById("usa"), teamB: teamById("pan"),
    scoreA: 0, scoreB: 0, status: "upcoming",
    date: "Jul 2, 2026", time: "20:00", stadium: "Arrowhead Stadium", city: "Kansas City, MO", group: "Group E",
    possessionA: 50, shotsA: 0, shotsB: 0, cornersA: 0, cornersB: 0, events: [],
  },
];

// ── Players ───────────────────────────────────────────────────────────────────
export const PLAYERS: Player[] = [
  { id: "p1", teamId: "arg", teamCode: "ARG", teamColor: "#74ACDF", teamTextColor: "#FFFFFF", name: "L. Messi", firstName: "Lionel", position: "Forward", number: 10, age: 38, height: "1.70m", club: "Inter Miami", foot: "Left", goals: 3, assists: 2, caps: 191, worldCupGoals: 13, photoUrl: "https://a.espncdn.com/i/headshots/soccer/players/full/45843.png" },
  { id: "p2", teamId: "fra", teamCode: "FRA", teamColor: "#002395", teamTextColor: "#FFFFFF", name: "K. Mbappé", firstName: "Kylian", position: "Forward", number: 7, age: 27, height: "1.78m", club: "Real Madrid", foot: "Left", goals: 3, assists: 1, caps: 89, worldCupGoals: 12, photoUrl: "https://a.espncdn.com/i/headshots/soccer/players/full/231568.png" },
  { id: "p3", teamId: "bra", teamCode: "BRA", teamColor: "#009C3B", teamTextColor: "#FFD700", name: "Vinicius Jr.", firstName: "Vinicius", position: "Forward", number: 7, age: 25, height: "1.76m", club: "Real Madrid", foot: "Right", goals: 3, assists: 2, caps: 45, worldCupGoals: 4, photoUrl: "https://a.espncdn.com/i/headshots/soccer/players/full/238744.png" },
  { id: "p4", teamId: "por", teamCode: "POR", teamColor: "#006600", teamTextColor: "#FFD700", name: "C. Ronaldo", firstName: "Cristiano", position: "Forward", number: 7, age: 41, height: "1.87m", club: "Al Nassr", foot: "Right", goals: 2, assists: 0, caps: 221, worldCupGoals: 8, photoUrl: "https://a.espncdn.com/i/headshots/soccer/players/full/22774.png" },
  { id: "p5", teamId: "esp", teamCode: "ESP", teamColor: "#C60B1E", teamTextColor: "#FFD700", name: "L. Yamal", firstName: "Lamine", position: "Forward", number: 19, age: 19, height: "1.80m", club: "Barcelona", foot: "Right", goals: 3, assists: 2, caps: 24, worldCupGoals: 3, photoUrl: "https://a.espncdn.com/i/headshots/soccer/players/full/362150.png" },
  { id: "p6", teamId: "bra", teamCode: "BRA", teamColor: "#009C3B", teamTextColor: "#FFD700", name: "Neymar", firstName: "Neymar", position: "Forward", number: 10, age: 34, height: "1.75m", club: "Santos", foot: "Right", goals: 2, assists: 1, caps: 125, worldCupGoals: 8, photoUrl: "https://a.espncdn.com/i/headshots/soccer/players/full/132204.png" },
  { id: "p7", teamId: "ger", teamCode: "GER", teamColor: "#333333", teamTextColor: "#FFFFFF", name: "T. Müller", firstName: "Thomas", position: "Forward", number: 25, age: 36, height: "1.86m", club: "Bayern Munich", foot: "Right", goals: 1, assists: 2, caps: 131, worldCupGoals: 10, photoUrl: "https://a.espncdn.com/i/headshots/soccer/players/full/123465.png" },
  { id: "p8", teamId: "ned", teamCode: "NED", teamColor: "#FF6B00", teamTextColor: "#FFFFFF", name: "V. Van Dijk", firstName: "Virgil", position: "Defender", number: 4, age: 34, height: "1.93m", club: "Liverpool", foot: "Right", goals: 0, assists: 1, caps: 72, worldCupGoals: 0, photoUrl: "https://a.espncdn.com/i/headshots/soccer/players/full/169191.png" },
  { id: "p9", teamId: "esp", teamCode: "ESP", teamColor: "#C60B1E", teamTextColor: "#FFD700", name: "Pedri", firstName: "Pedri", position: "Midfielder", number: 8, age: 23, height: "1.74m", club: "Barcelona", foot: "Left", goals: 1, assists: 2, caps: 38, worldCupGoals: 1, photoUrl: "https://a.espncdn.com/i/headshots/soccer/players/full/250465.png" },
  { id: "p10", teamId: "fra", teamCode: "FRA", teamColor: "#002395", teamTextColor: "#FFFFFF", name: "A. Griezmann", firstName: "Antoine", position: "Forward", number: 7, age: 35, height: "1.76m", club: "Atletico Madrid", foot: "Left", goals: 2, assists: 1, caps: 134, worldCupGoals: 7, photoUrl: "https://a.espncdn.com/i/headshots/soccer/players/full/175943.png" },
  { id: "p11", teamId: "ned", teamCode: "NED", teamColor: "#FF6B00", teamTextColor: "#FFFFFF", name: "C. Gakpo", firstName: "Cody", position: "Forward", number: 11, age: 25, height: "1.89m", club: "Liverpool", foot: "Left", goals: 1, assists: 1, caps: 38, worldCupGoals: 3, photoUrl: "https://a.espncdn.com/i/headshots/soccer/players/full/249524.png" },
  { id: "p12", teamId: "por", teamCode: "POR", teamColor: "#006600", teamTextColor: "#FFD700", name: "B. Fernandes", firstName: "Bruno", position: "Midfielder", number: 8, age: 30, height: "1.79m", club: "Manchester United", foot: "Right", goals: 1, assists: 2, caps: 75, worldCupGoals: 1, photoUrl: "https://a.espncdn.com/i/headshots/soccer/players/full/238692.png" },
  { id: "p13", teamId: "ger", teamCode: "GER", teamColor: "#333333", teamTextColor: "#FFFFFF", name: "F. Wirtz", firstName: "Florian", position: "Midfielder", number: 10, age: 22, height: "1.76m", club: "Bayer Leverkusen", foot: "Left", goals: 1, assists: 0, caps: 29, worldCupGoals: 1, photoUrl: "https://a.espncdn.com/i/headshots/soccer/players/full/303748.png" },
  { id: "p14", teamId: "usa", teamCode: "USA", teamColor: "#002868", teamTextColor: "#FFFFFF", name: "C. Pulisic", firstName: "Christian", position: "Forward", number: 10, age: 27, height: "1.77m", club: "AC Milan", foot: "Right", goals: 1, assists: 1, caps: 74, worldCupGoals: 1, photoUrl: "https://a.espncdn.com/i/headshots/soccer/players/full/222378.png" },
  { id: "p15", teamId: "col", teamColor: "#FCD116", teamTextColor: "#003087", name: "L. Díaz", firstName: "Luis", position: "Forward", number: 7, age: 27, height: "1.78m", club: "Liverpool", foot: "Left", goals: 2, assists: 0, caps: 48, worldCupGoals: 2, photoUrl: "https://a.espncdn.com/i/headshots/soccer/players/full/257390.png" },
  { id: "p16", teamId: "bra", teamCode: "BRA", teamColor: "#009C3B", teamTextColor: "#FFD700", name: "Rodrygo", firstName: "Rodrygo", position: "Forward", number: 11, age: 24, height: "1.74m", club: "Real Madrid", foot: "Right", goals: 1, assists: 1, caps: 31, worldCupGoals: 1, photoUrl: "https://a.espncdn.com/i/headshots/soccer/players/full/267804.png" },
  { id: "p17", teamId: "cro", teamCode: "CRO", teamColor: "#FF0000", teamTextColor: "#FFFFFF", name: "L. Modrić", firstName: "Luka", position: "Midfielder", number: 10, age: 40, height: "1.72m", club: "Real Madrid", foot: "Right", goals: 1, assists: 1, caps: 177, worldCupGoals: 3, photoUrl: "https://a.espncdn.com/i/headshots/soccer/players/full/76762.png" },
  { id: "p18", teamId: "esp", teamCode: "ESP", teamColor: "#C60B1E", teamTextColor: "#FFD700", name: "A. Morata", firstName: "Álvaro", position: "Forward", number: 9, age: 33, height: "1.89m", club: "AC Milan", foot: "Right", goals: 2, assists: 0, caps: 80, worldCupGoals: 2, photoUrl: "https://a.espncdn.com/i/headshots/soccer/players/full/157143.png" },
  { id: "p19", teamId: "jam", teamCode: "JPN", teamColor: "#BC002D", teamTextColor: "#FFFFFF", name: "Y. Mitoma", firstName: "Kaoru", position: "Forward", number: 11, age: 27, height: "1.78m", club: "Brighton", foot: "Left", goals: 1, assists: 0, caps: 32, worldCupGoals: 1, photoUrl: "https://a.espncdn.com/i/headshots/soccer/players/full/274278.png" },
  { id: "p20", teamId: "mar", teamCode: "MAR", teamColor: "#C1272D", teamTextColor: "#FFFFFF", name: "H. Ziyech", firstName: "Hakim", position: "Midfielder", number: 7, age: 32, height: "1.81m", club: "Galatasaray", foot: "Left", goals: 1, assists: 0, caps: 55, worldCupGoals: 1, photoUrl: "https://a.espncdn.com/i/headshots/soccer/players/full/176733.png" },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

export function buildTournamentContext(): string {
  const finished = MATCHES.filter((m) => m.status === "finished");
  const live = MATCHES.filter((m) => m.status === "live");
  const upcoming = MATCHES.filter((m) => m.status === "upcoming").slice(0, 8);

  const topScorers = [...PLAYERS]
    .sort((a, b) => b.goals - a.goals)
    .slice(0, 5)
    .map((p) => `${p.firstName} ${p.name.split(" ").slice(-1)[0]} (${p.teamCode}) ${p.goals}G ${p.assists}A`)
    .join(", ");

  const liveStr = live.length
    ? live.map((m) => `${m.teamA.name} ${m.scoreA}–${m.scoreB} ${m.teamB.name} (${m.minute}')`).join("; ")
    : "No matches currently live";

  const recentStr = finished
    .slice(-5)
    .map((m) => `${m.teamA.name} ${m.scoreA}–${m.scoreB} ${m.teamB.name} (${m.date}, ${m.group})`)
    .join("; ");

  const upcomingStr = upcoming
    .map((m) => `${m.teamA.name} vs ${m.teamB.name} — ${m.date} ${m.time} at ${m.stadium}`)
    .join("; ");

  const standings = TEAMS.filter((t) => t.played > 0)
    .sort((a, b) => b.points - a.points || b.goalsFor - b.goalsAgainst - (a.goalsFor - a.goalsAgainst))
    .slice(0, 8)
    .map((t) => `${t.name} (Group ${t.group}): ${t.points}pts ${t.won}W-${t.drawn}D-${t.lost}L`)
    .join("; ");

  return `
LIVE NOW: ${liveStr}
RECENT RESULTS: ${recentStr}
UPCOMING FIXTURES: ${upcomingStr}
TOP SCORERS: ${topScorers}
GROUP STANDINGS (top 8): ${standings}
TOTAL MATCHES PLAYED: ${finished.length} | REMAINING: ${MATCHES.filter((m) => m.status === "upcoming").length}
FINAL: MetLife Stadium, East Rutherford — July 19, 2026
`.trim();
}
