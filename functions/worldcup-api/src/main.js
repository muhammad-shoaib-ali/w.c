// ── ESPN public API client ────────────────────────────────────────────────────
const ESPN_BASE = "https://site.api.espn.com/apis/site/v2/sports/soccer/fifa.world";

const GROUP_MAP = {
  MEX:"A",RSA:"A",KOR:"A",CZE:"A",
  CAN:"B",BIH:"B",QAT:"B",SUI:"B",
  USA:"C",PAR:"C",AUS:"C",TUR:"C",
  BRA:"D",MAR:"D",SCO:"D",HAI:"D",
  GER:"E",CUW:"E",CIV:"E",ECU:"E",
  NED:"F",JPN:"F",SWE:"F",TUN:"F",
  ESP:"G",CPV:"G",KSA:"G",URU:"G",
  BEL:"H",EGY:"H",IRN:"H",NZL:"H",
  FRA:"I",SEN:"I",NOR:"I",IRQ:"I",
  ARG:"J",ALG:"J",AUT:"J",JOR:"J",
  POR:"K",COD:"K",UZB:"K",COL:"K",
  ENG:"L",CRO:"L",GHA:"L",PAN:"L",
};

const FLAG_MAP = {
  MEX:"mx",RSA:"za",KOR:"kr",CZE:"cz",
  CAN:"ca",BIH:"ba",QAT:"qa",SUI:"ch",
  USA:"us",PAR:"py",AUS:"au",TUR:"tr",
  BRA:"br",MAR:"ma",SCO:"gb-sct",HAI:"ht",
  GER:"de",CUW:"cw",CIV:"ci",ECU:"ec",
  NED:"nl",JPN:"jp",SWE:"se",TUN:"tn",
  ESP:"es",CPV:"cv",KSA:"sa",URU:"uy",
  BEL:"be",EGY:"eg",IRN:"ir",NZL:"nz",
  FRA:"fr",SEN:"sn",NOR:"no",IRQ:"iq",
  ARG:"ar",ALG:"dz",AUT:"at",JOR:"jo",
  POR:"pt",COD:"cd",UZB:"uz",COL:"co",
  ENG:"gb-eng",CRO:"hr",GHA:"gh",PAN:"pa",
};

const RANK_MAP = {
  ARG:1,FRA:2,ESP:3,ENG:4,BRA:5,POR:6,NED:7,BEL:8,GER:9,URU:10,
  COL:11,USA:13,MEX:15,JPN:17,MAR:14,KOR:23,AUS:24,SWE:26,CRO:10,
  SUI:19,TUR:28,NOR:30,SEN:18,IRN:22,CZE:33,ECU:31,GHA:42,NZL:97,
  QAT:37,HAI:82,BIH:50,SCO:35,CUW:85,PAR:47,CPV:60,IRQ:55,ALG:34,
  JOR:68,COD:38,UZB:72,RSA:62,CAN:48,CIV:35,TUN:40,EGY:33,PAN:38,KSA:56,
};

const COACH_MAP = {
  ARG:"Lionel Scaloni",FRA:"Didier Deschamps",ESP:"Luis de la Fuente",
  ENG:"Gareth Southgate",BRA:"Dorival Júnior",POR:"Roberto Martínez",
  NED:"Ronald Koeman",BEL:"Domenico Tedesco",GER:"Julian Nagelsmann",
  URU:"Marcelo Bielsa",COL:"Néstor Lorenzo",USA:"Gregg Berhalter",
  MEX:"Javier Aguirre",JPN:"Hajime Moriyasu",MAR:"Walid Regragui",
  KOR:"Hong Myung-bo",AUS:"Tony Popovic",SWE:"Jon Dahl Tomasson",
  CRO:"Zlatko Dalić",SUI:"Murat Yakın",TUR:"Vincenzo Montella",
  NOR:"Ståle Solbakken",SEN:"Aliou Cissé",IRN:"Amir Ghalenoei",
  CZE:"Ivan Hašek",ECU:"Sebastián Beccacece",GHA:"Otto Addo",
  NZL:"Darren Bazeley",QAT:"Marquez López",HAI:"Marc Collat",
  BIH:"Sergej Barbarez",SCO:"Steve Clarke",CUW:"Arsène Charles",
  PAR:"Daniel Garnero",CPV:"Pedro Brito",IRQ:"Jesús Casas",
  ALG:"Vladimir Petkovic",JOR:"Hussein Ammouta",COD:"Sébastien Desabre",
  UZB:"Srecko Katanec",RSA:"Hugo Broos",CAN:"Jesse Marsch",
  CIV:"Emerse Faé",TUN:"Faouzi Benzarti",EGY:"Hossam Hassan",
  PAN:"Thomas Christiansen",KSA:"Roberto Mancini",
};

const WC_WINS = {BRA:5,GER:4,ARG:3,ITA:4,FRA:2,URU:2,ENG:1,ESP:1};

const espnCache = {};
function getCached(key, ttlMs) {
  const e = espnCache[key];
  return e && Date.now() - e.ts < ttlMs ? e.data : null;
}
function setCached(key, data) { espnCache[key] = { data, ts: Date.now() }; }

function mapStatus(name) {
  const n = (name || "").toUpperCase();
  if (n.includes("IN_PROGRESS") || n.includes("HALFTIME") || n.includes("EXTRA_TIME") || n.includes("PENALTY")) return "live";
  if (n.includes("FINAL") || n.includes("FULL_TIME") || n.includes("COMPLETED")) return "finished";
  return "upcoming";
}

function buildTeam(comp) {
  const t = comp.team;
  const code = t.abbreviation;
  return {
    id: code.toLowerCase(),
    name: t.displayName || t.name,
    code,
    flag: FLAG_MAP[code] || code.toLowerCase(),
    color: `#${t.color || "1a1a2e"}`,
    textColor: `#${t.alternateColor || "ffffff"}`,
    rank: RANK_MAP[code] || 99,
    group: `Group ${GROUP_MAP[code] || "?"}`,
    points:0, played:0, won:0, drawn:0, lost:0, goalsFor:0, goalsAgainst:0,
    coach: COACH_MAP[code] || "TBD",
    wonWorldCups: WC_WINS[code] || 0,
    logoUrl: t.logo || `https://a.espncdn.com/i/teamlogos/soccer/500/${t.id}.png`,
  };
}

function transformEvent(event) {
  const comp = event.competitions?.[0];
  if (!comp) return null;
  const home = comp.competitors?.find(c => c.homeAway === "home");
  const away = comp.competitors?.find(c => c.homeAway === "away");
  if (!home || !away) return null;

  const statusName = comp.status?.type?.name || "STATUS_SCHEDULED";
  const status = mapStatus(statusName);
  const clock = comp.status?.clock || 0;
  const displayClock = comp.status?.displayClock || "";

  const teamA = buildTeam(home);
  const teamB = buildTeam(away);
  const d = new Date(event.date);
  const dateStr = d.toLocaleDateString("en-US", { month:"short", day:"numeric", year:"numeric" });
  const timeStr = d.toLocaleTimeString("en-US", { hour:"2-digit", minute:"2-digit", hour12:false, timeZone:"America/New_York" });
  const venue = comp.venue;
  const groupLetter = GROUP_MAP[home.team.abbreviation] || "";
  const broadcast = (comp.geoBroadcasts || [])
    .filter(b => b.lang === "en")
    .map(b => b.media?.shortName).filter(Boolean).join(", ");

  return {
    id: event.id,
    teamA, teamB,
    scoreA: status !== "upcoming" ? parseInt(home.score || "0", 10) : 0,
    scoreB: status !== "upcoming" ? parseInt(away.score || "0", 10) : 0,
    status,
    minute: status === "live" ? Math.round(clock) : undefined,
    displayClock: status === "live" ? displayClock : undefined,
    date: dateStr,
    time: timeStr + " ET",
    stadium: venue?.fullName || "",
    city: venue?.address?.city || "",
    country: venue?.address?.country || "",
    group: groupLetter ? `Group ${groupLetter}` : "Round of 32+",
    broadcast,
    events: [],
    possessionA:50, shotsA:0, shotsB:0, cornersA:0, cornersB:0,
  };
}

async function fetchToday() {
  const cached = getCached("today", 30_000);
  if (cached) return cached;
  const r = await fetch(`${ESPN_BASE}/scoreboard`);
  if (!r.ok) throw new Error(`ESPN today ${r.status}`);
  const data = await r.json();
  const matches = (data.events || []).map(transformEvent).filter(Boolean);
  setCached("today", matches);
  return matches;
}

async function fetchAllGroupStage() {
  const cached = getCached("groupstage", 5 * 60_000);
  if (cached) return cached;
  const r = await fetch(`${ESPN_BASE}/scoreboard?dates=20260611-20260703&limit=200`);
  if (!r.ok) throw new Error(`ESPN schedule ${r.status}`);
  const data = await r.json();
  const matches = (data.events || []).map(transformEvent).filter(Boolean);
  setCached("groupstage", matches);
  return matches;
}

async function fetchTeams() {
  const cached = getCached("teams", 60 * 60_000);
  if (cached) return cached;
  const r = await fetch(`${ESPN_BASE}/teams?limit=100`);
  if (!r.ok) throw new Error(`ESPN teams ${r.status}`);
  const data = await r.json();
  const raw = data.sports?.[0]?.leagues?.[0]?.teams || [];
  const teams = raw.map(({ team: t }) => {
    const code = t.abbreviation;
    return {
      id: code.toLowerCase(), name: t.displayName, code,
      flag: FLAG_MAP[code] || code.toLowerCase(),
      color: `#${t.color || "1a1a2e"}`,
      textColor: `#${t.alternateColor || "ffffff"}`,
      rank: RANK_MAP[code] || 99,
      group: `Group ${GROUP_MAP[code] || "?"}`,
      points:0, played:0, won:0, drawn:0, lost:0, goalsFor:0, goalsAgainst:0,
      coach: COACH_MAP[code] || "TBD",
      wonWorldCups: WC_WINS[code] || 0,
      logoUrl: t.logos?.[0]?.href || `https://a.espncdn.com/i/teamlogos/soccer/500/${t.id}.png`,
    };
  });
  setCached("teams", teams);
  return teams;
}

function buildLiveContext(matches) {
  const live = matches.filter(m => m.status === "live");
  const finished = matches.filter(m => m.status === "finished").slice(-5);
  const upcoming = matches.filter(m => m.status === "upcoming").slice(0, 6);
  const liveStr = live.length
    ? live.map(m => `${m.teamA.name} ${m.scoreA}–${m.scoreB} ${m.teamB.name} (${m.displayClock || m.minute + "'"}`).join("; ")
    : "No matches currently live";
  const finishedStr = finished.length
    ? finished.map(m => `${m.teamA.name} ${m.scoreA}–${m.scoreB} ${m.teamB.name} (${m.date}, ${m.group})`).join("; ")
    : "No finished matches yet";
  const upcomingStr = upcoming.map(m => `${m.teamA.name} vs ${m.teamB.name} — ${m.date} ${m.time} at ${m.stadium}, ${m.city}`).join("; ");
  return `LIVE: ${liveStr}\nRECENT RESULTS: ${finishedStr}\nNEXT FIXTURES: ${upcomingStr}`;
}

// ── News fetching ─────────────────────────────────────────────────────────────
const IMAGE_COLORS = ["#0f2a1a","#2a0f0f","#0f1a2a","#1a0f2a","#2a1f0f","#0f2a2a","#1f2a0f","#2a0f1f"];
let newsCache = null;
const NEWS_CACHE_TTL = 5 * 60_000;

function relativeTime(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 2) return "just now";
  if (mins < 60) return `${mins} mins ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs === 1 ? "" : "s"} ago`;
  const days = Math.floor(hrs / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

function detectTags(text) {
  const lower = text.toLowerCase();
  const tags = [];
  if (/transfer|sign(ed|ing)?|deal|contract|fee|bid|move|arrival/.test(lower)) tags.push("Transfers");
  if (/injur|injury|sidelined|doubt|scan|fitness|surgery|out for/.test(lower)) tags.push("Injuries");
  if (tags.length === 0) tags.push("Tournament");
  return tags;
}

function estimateReadTime(text) {
  const words = text.trim().split(/\s+/).length;
  return `${Math.max(1, Math.round(words / 200))} min read`;
}

function buildSummary(text) {
  if (!text) return [];
  const sentences = text.split(/(?<=[.!?])\s+/).filter(s => s.trim().length > 15).slice(0, 3);
  return sentences.length ? sentences : [text.slice(0, 140)];
}

function stripHtml(html) {
  return html.replace(/<[^>]+>/g," ").replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&nbsp;/g," ").replace(/\s{2,}/g," ").trim();
}

async function fetchNewsApi(apiKey) {
  const q = encodeURIComponent("FIFA World Cup 2026 OR football World Cup soccer");
  const url = `https://newsapi.org/v2/everything?q=${q}&language=en&sortBy=publishedAt&pageSize=25&apiKey=${apiKey}`;
  const r = await fetch(url);
  if (!r.ok) throw new Error(`NewsAPI ${r.status}`);
  const data = await r.json();
  return (data.articles || []).filter(a => a.title && a.title !== "[Removed]").map((a, i) => {
    const desc = a.description || "";
    const raw = (a.content || "").replace(/\[\+\d+ chars\]$/, "").trim();
    const content = raw.length > desc.length ? raw : desc;
    return {
      id: `na-${i}-${Date.now()}`, title: a.title,
      summary: buildSummary(desc), content: content || desc,
      source: a.source.name, timestamp: relativeTime(a.publishedAt),
      tags: detectTags(`${a.title} ${desc}`), readingTime: estimateReadTime(content || desc),
      imageColor: IMAGE_COLORS[i % IMAGE_COLORS.length],
      imageUrl: a.urlToImage, url: a.url, aiSummary: false,
    };
  });
}

async function fetchGuardian() {
  const q = encodeURIComponent("FIFA World Cup 2026 football");
  const url = `https://content.guardianapis.com/search?q=${q}&section=football&api-key=test&show-fields=trailText,headline,thumbnail,body&page-size=20&order-by=newest`;
  const r = await fetch(url);
  if (!r.ok) throw new Error(`Guardian ${r.status}`);
  const data = await r.json();
  return (data.response?.results || []).map((r, i) => {
    const title = r.fields?.headline || r.webTitle;
    const desc = stripHtml(r.fields?.trailText || "");
    const body = r.fields?.body ? stripHtml(r.fields.body) : desc;
    return {
      id: `gu-${i}-${Date.now()}`, title,
      summary: buildSummary(desc), content: body || desc,
      source: "The Guardian", timestamp: relativeTime(r.webPublicationDate),
      tags: detectTags(`${title} ${desc}`), readingTime: estimateReadTime(body || desc),
      imageColor: IMAGE_COLORS[(i + 4) % IMAGE_COLORS.length],
      imageUrl: r.fields?.thumbnail || null, url: r.webUrl, aiSummary: false,
    };
  });
}

async function fetchBbcRss() {
  const r = await fetch("https://feeds.bbci.co.uk/sport/football/rss.xml", { headers: { "User-Agent": "WorldCupCompanion/1.0" } });
  if (!r.ok) throw new Error(`BBC RSS ${r.status}`);
  const xml = await r.text();
  const items = [];
  const re = /<item>([\s\S]*?)<\/item>/g;
  let m;
  while ((m = re.exec(xml)) !== null) items.push(m[1]);

  function extractCdata(block, tag) {
    const re2 = new RegExp(`<${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]><\\/${tag}>|<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i");
    const mx = block.match(re2);
    return mx ? stripHtml((mx[1] || mx[2] || "").trim()) : "";
  }
  function extractAttr(block, pat) { const mx = block.match(pat); return mx ? mx[1] : ""; }

  const kw = /world cup|fifa|football|soccer|premier league|champions league|transfer/i;
  return items.filter(item => kw.test(extractCdata(item, "title"))).slice(0, 20).map((item, i) => {
    const title = extractCdata(item, "title");
    const desc = extractCdata(item, "description");
    const pubDate = extractCdata(item, "pubDate");
    const link = extractCdata(item, "link") || extractAttr(item, /<link>([^<]+)<\/link>/i);
    const imageUrl = extractAttr(item, /media:thumbnail[^>]+url="([^"]+)"/) || extractAttr(item, /enclosure[^>]+url="([^"]+)"/) || null;
    const ts = pubDate ? relativeTime(new Date(pubDate).toISOString()) : "recently";
    return {
      id: `bbc-${i}-${Date.now()}`, title,
      summary: buildSummary(desc), content: desc,
      source: "BBC Sport", timestamp: ts,
      tags: detectTags(`${title} ${desc}`), readingTime: estimateReadTime(desc),
      imageColor: IMAGE_COLORS[(i + 2) % IMAGE_COLORS.length],
      imageUrl, url: link || null, aiSummary: false,
    };
  });
}

// ── Static player data ────────────────────────────────────────────────────────
const PLAYERS = [
  // Argentina
  {id:"arg-1",teamId:"arg",teamCode:"ARG",teamColor:"#74ACDF",teamTextColor:"#FFFFFF",name:"Lionel Messi",firstName:"Lionel",position:"Forward",number:10,age:37,height:"170cm",club:"Inter Miami",foot:"Left",goals:106,assists:58,caps:187,worldCupGoals:13},
  {id:"arg-2",teamId:"arg",teamCode:"ARG",teamColor:"#74ACDF",teamTextColor:"#FFFFFF",name:"Julián Álvarez",firstName:"Julián",position:"Forward",number:9,age:24,height:"171cm",club:"Atlético Madrid",foot:"Right",goals:17,assists:8,caps:42,worldCupGoals:4},
  {id:"arg-3",teamId:"arg",teamCode:"ARG",teamColor:"#74ACDF",teamTextColor:"#FFFFFF",name:"Rodrigo De Paul",firstName:"Rodrigo",position:"Midfielder",number:7,age:30,height:"180cm",club:"Atlético Madrid",foot:"Right",goals:8,assists:15,caps:60,worldCupGoals:0},
  // France
  {id:"fra-1",teamId:"fra",teamCode:"FRA",teamColor:"#002395",teamTextColor:"#FFFFFF",name:"Kylian Mbappé",firstName:"Kylian",position:"Forward",number:10,age:26,height:"178cm",club:"Real Madrid",foot:"Right",goals:48,assists:27,caps:87,worldCupGoals:12},
  {id:"fra-2",teamId:"fra",teamCode:"FRA",teamColor:"#002395",teamTextColor:"#FFFFFF",name:"Antoine Griezmann",firstName:"Antoine",position:"Forward",number:7,age:33,height:"176cm",club:"Atlético Madrid",foot:"Left",goals:44,assists:32,caps:131,worldCupGoals:6},
  {id:"fra-3",teamId:"fra",teamCode:"FRA",teamColor:"#002395",teamTextColor:"#FFFFFF",name:"Aurélien Tchouaméni",firstName:"Aurélien",position:"Midfielder",number:8,age:24,height:"187cm",club:"Real Madrid",foot:"Right",goals:5,assists:4,caps:41,worldCupGoals:0},
  // England
  {id:"eng-1",teamId:"eng",teamCode:"ENG",teamColor:"#003090",teamTextColor:"#FFFFFF",name:"Harry Kane",firstName:"Harry",position:"Forward",number:9,age:31,height:"188cm",club:"Bayern Munich",foot:"Right",goals:66,assists:21,caps:97,worldCupGoals:8},
  {id:"eng-2",teamId:"eng",teamCode:"ENG",teamColor:"#003090",teamTextColor:"#FFFFFF",name:"Jude Bellingham",firstName:"Jude",position:"Midfielder",number:10,age:21,height:"186cm",club:"Real Madrid",foot:"Right",goals:13,assists:10,caps:42,worldCupGoals:3},
  {id:"eng-3",teamId:"eng",teamCode:"ENG",teamColor:"#003090",teamTextColor:"#FFFFFF",name:"Bukayo Saka",firstName:"Bukayo",position:"Forward",number:7,age:23,height:"178cm",club:"Arsenal",foot:"Left",goals:20,assists:21,caps:49,worldCupGoals:3},
  // Brazil
  {id:"bra-1",teamId:"bra",teamCode:"BRA",teamColor:"#009C3B",teamTextColor:"#FFD700",name:"Vinicius Jr.",firstName:"Vinicius",position:"Forward",number:7,age:24,height:"176cm",club:"Real Madrid",foot:"Left",goals:26,assists:14,caps:57,worldCupGoals:0},
  {id:"bra-2",teamId:"bra",teamCode:"BRA",teamColor:"#009C3B",teamTextColor:"#FFD700",name:"Rodrygo",firstName:"Rodrygo",position:"Forward",number:10,age:23,height:"174cm",club:"Real Madrid",foot:"Right",goals:14,assists:12,caps:41,worldCupGoals:0},
  {id:"bra-3",teamId:"bra",teamCode:"BRA",teamColor:"#009C3B",teamTextColor:"#FFD700",name:"Lucas Paquetá",firstName:"Lucas",position:"Midfielder",number:11,age:27,height:"180cm",club:"West Ham",foot:"Right",goals:9,assists:13,caps:55,worldCupGoals:0},
  // Spain
  {id:"esp-1",teamId:"esp",teamCode:"ESP",teamColor:"#AA151B",teamTextColor:"#F1BF00",name:"Pedri",firstName:"Pedri",position:"Midfielder",number:8,age:22,height:"174cm",club:"Barcelona",foot:"Left",goals:8,assists:12,caps:38,worldCupGoals:0},
  {id:"esp-2",teamId:"esp",teamCode:"ESP",teamColor:"#AA151B",teamTextColor:"#F1BF00",name:"Lamine Yamal",firstName:"Lamine",position:"Forward",number:19,age:17,height:"180cm",club:"Barcelona",foot:"Right",goals:5,assists:8,caps:22,worldCupGoals:0},
  {id:"esp-3",teamId:"esp",teamCode:"ESP",teamColor:"#AA151B",teamTextColor:"#F1BF00",name:"Álvaro Morata",firstName:"Álvaro",position:"Forward",number:9,age:32,height:"189cm",club:"AC Milan",foot:"Right",goals:35,assists:14,caps:81,worldCupGoals:3},
  // Germany
  {id:"ger-1",teamId:"ger",teamCode:"GER",teamColor:"#000000",teamTextColor:"#FFFFFF",name:"Florian Wirtz",firstName:"Florian",position:"Midfielder",number:10,age:21,height:"176cm",club:"Bayer Leverkusen",foot:"Left",goals:9,assists:18,caps:25,worldCupGoals:0},
  {id:"ger-2",teamId:"ger",teamCode:"GER",teamColor:"#000000",teamTextColor:"#FFFFFF",name:"Kai Havertz",firstName:"Kai",position:"Forward",number:9,age:25,height:"190cm",club:"Arsenal",foot:"Right",goals:22,assists:10,caps:55,worldCupGoals:0},
  {id:"ger-3",teamId:"ger",teamCode:"GER",teamColor:"#000000",teamTextColor:"#FFFFFF",name:"Jamal Musiala",firstName:"Jamal",position:"Midfielder",number:14,age:21,height:"182cm",club:"Bayern Munich",foot:"Right",goals:12,assists:14,caps:39,worldCupGoals:4},
  // Portugal
  {id:"por-1",teamId:"por",teamCode:"POR",teamColor:"#006600",teamTextColor:"#FFFFFF",name:"Cristiano Ronaldo",firstName:"Cristiano",position:"Forward",number:7,age:40,height:"187cm",club:"Al Nassr",foot:"Right",goals:136,assists:43,caps:214,worldCupGoals:8},
  {id:"por-2",teamId:"por",teamCode:"POR",teamColor:"#006600",teamTextColor:"#FFFFFF",name:"Bruno Fernandes",firstName:"Bruno",position:"Midfielder",number:8,age:30,height:"181cm",club:"Manchester United",foot:"Right",goals:21,assists:21,caps:73,worldCupGoals:0},
  // Netherlands
  {id:"ned-1",teamId:"ned",teamCode:"NED",teamColor:"#FF6600",teamTextColor:"#FFFFFF",name:"Virgil van Dijk",firstName:"Virgil",position:"Defender",number:4,age:33,height:"193cm",club:"Liverpool",foot:"Right",goals:10,assists:5,caps:65,worldCupGoals:0},
  {id:"ned-2",teamId:"ned",teamCode:"NED",teamColor:"#FF6600",teamTextColor:"#FFFFFF",name:"Memphis Depay",firstName:"Memphis",position:"Forward",number:10,age:30,height:"176cm",club:"Atlético Madrid",foot:"Right",goals:44,assists:17,caps:107,worldCupGoals:1},
  // Morocco
  {id:"mar-1",teamId:"mar",teamCode:"MAR",teamColor:"#C1272D",teamTextColor:"#FFFFFF",name:"Achraf Hakimi",firstName:"Achraf",position:"Defender",number:2,age:25,height:"181cm",club:"PSG",foot:"Right",goals:12,assists:18,caps:72,worldCupGoals:1},
  {id:"mar-2",teamId:"mar",teamCode:"MAR",teamColor:"#C1272D",teamTextColor:"#FFFFFF",name:"Hakim Ziyech",firstName:"Hakim",position:"Midfielder",number:7,age:32,height:"181cm",club:"Galatasaray",foot:"Right",goals:23,assists:22,caps:74,worldCupGoals:0},
  // USA
  {id:"usa-1",teamId:"usa",teamCode:"USA",teamColor:"#002868",teamTextColor:"#FFFFFF",name:"Christian Pulisic",firstName:"Christian",position:"Forward",number:10,age:26,height:"177cm",club:"AC Milan",foot:"Right",goals:27,assists:19,caps:74,worldCupGoals:1},
  {id:"usa-2",teamId:"usa",teamCode:"USA",teamColor:"#002868",teamTextColor:"#FFFFFF",name:"Weston McKennie",firstName:"Weston",position:"Midfielder",number:8,age:26,height:"183cm",club:"Juventus",foot:"Right",goals:12,assists:9,caps:55,worldCupGoals:0},
  // Mexico
  {id:"mex-1",teamId:"mex",teamCode:"MEX",teamColor:"#006847",teamTextColor:"#FFFFFF",name:"Hirving Lozano",firstName:"Hirving",position:"Forward",number:22,age:29,height:"175cm",club:"PSV",foot:"Right",goals:30,assists:19,caps:90,worldCupGoals:2},
  {id:"mex-2",teamId:"mex",teamCode:"MEX",teamColor:"#006847",teamTextColor:"#FFFFFF",name:"Edson Álvarez",firstName:"Edson",position:"Midfielder",number:4,age:27,height:"188cm",club:"West Ham",foot:"Right",goals:6,assists:4,caps:74,worldCupGoals:1},
  // Japan
  {id:"jpn-1",teamId:"jpn",teamCode:"JPN",teamColor:"#000080",teamTextColor:"#FFFFFF",name:"Takumi Minamino",firstName:"Takumi",position:"Forward",number:10,age:29,height:"173cm",club:"Monaco",foot:"Right",goals:27,assists:14,caps:71,worldCupGoals:1},
  {id:"jpn-2",teamId:"jpn",teamCode:"JPN",teamColor:"#000080",teamTextColor:"#FFFFFF",name:"Daichi Kamada",firstName:"Daichi",position:"Midfielder",number:14,age:28,height:"182cm",club:"Crystal Palace",foot:"Right",goals:17,assists:12,caps:46,worldCupGoals:0},
  // South Korea
  {id:"kor-1",teamId:"kor",teamCode:"KOR",teamColor:"#C9151E",teamTextColor:"#FFFFFF",name:"Son Heung-min",firstName:"Son",position:"Forward",number:7,age:32,height:"183cm",club:"Tottenham",foot:"Left",goals:43,assists:32,caps:118,worldCupGoals:2},
  {id:"kor-2",teamId:"kor",teamCode:"KOR",teamColor:"#C9151E",teamTextColor:"#FFFFFF",name:"Lee Kang-in",firstName:"Kang-in",position:"Midfielder",number:10,age:23,height:"175cm",club:"PSG",foot:"Right",goals:9,assists:8,caps:41,worldCupGoals:0},
  // Belgium
  {id:"bel-1",teamId:"bel",teamCode:"BEL",teamColor:"#EF3340",teamTextColor:"#FFFFFF",name:"Kevin De Bruyne",firstName:"Kevin",position:"Midfielder",number:7,age:33,height:"181cm",club:"Manchester City",foot:"Right",goals:27,assists:51,caps:102,worldCupGoals:1},
  {id:"bel-2",teamId:"bel",teamCode:"BEL",teamColor:"#EF3340",teamTextColor:"#FFFFFF",name:"Romelu Lukaku",firstName:"Romelu",position:"Forward",number:9,age:31,height:"190cm",club:"Napoli",foot:"Right",goals:85,assists:26,caps:110,worldCupGoals:2},
  // Uruguay
  {id:"uru-1",teamId:"uru",teamCode:"URU",teamColor:"#75AADB",teamTextColor:"#FFFFFF",name:"Darwin Núñez",firstName:"Darwin",position:"Forward",number:9,age:25,height:"187cm",club:"Liverpool",foot:"Right",goals:20,assists:10,caps:50,worldCupGoals:0},
  {id:"uru-2",teamId:"uru",teamCode:"URU",teamColor:"#75AADB",teamTextColor:"#FFFFFF",name:"Federico Valverde",firstName:"Federico",position:"Midfielder",number:8,age:25,height:"182cm",club:"Real Madrid",foot:"Right",goals:8,assists:12,caps:60,worldCupGoals:0},
  // Colombia
  {id:"col-1",teamId:"col",teamCode:"COL",teamColor:"#FCD116",teamTextColor:"#003087",name:"Luis Díaz",firstName:"Luis",position:"Forward",number:7,age:27,height:"177cm",club:"Liverpool",foot:"Left",goals:22,assists:14,caps:55,worldCupGoals:0},
  {id:"col-2",teamId:"col",teamCode:"COL",teamColor:"#FCD116",teamTextColor:"#003087",name:"James Rodríguez",firstName:"James",position:"Midfielder",number:10,age:33,height:"180cm",club:"Rayo Vallecano",foot:"Left",goals:30,assists:37,caps:100,worldCupGoals:6},
  // Canada
  {id:"can-1",teamId:"can",teamCode:"CAN",teamColor:"#FF0000",teamTextColor:"#FFFFFF",name:"Alphonso Davies",firstName:"Alphonso",position:"Defender",number:3,age:24,height:"182cm",club:"Bayern Munich",foot:"Left",goals:14,assists:18,caps:55,worldCupGoals:0},
  {id:"can-2",teamId:"can",teamCode:"CAN",teamColor:"#FF0000",teamTextColor:"#FFFFFF",name:"Jonathan David",firstName:"Jonathan",position:"Forward",number:9,age:24,height:"176cm",club:"Lille",foot:"Right",goals:24,assists:10,caps:48,worldCupGoals:0},
  // Norway
  {id:"nor-1",teamId:"nor",teamCode:"NOR",teamColor:"#EF2B2D",teamTextColor:"#FFFFFF",name:"Erling Haaland",firstName:"Erling",position:"Forward",number:9,age:24,height:"194cm",club:"Manchester City",foot:"Left",goals:31,assists:9,caps:33,worldCupGoals:0},
  {id:"nor-2",teamId:"nor",teamCode:"NOR",teamColor:"#EF2B2D",teamTextColor:"#FFFFFF",name:"Martin Ødegaard",firstName:"Martin",position:"Midfielder",number:10,age:26,height:"178cm",club:"Arsenal",foot:"Right",goals:15,assists:20,caps:62,worldCupGoals:0},
  // Senegal
  {id:"sen-1",teamId:"sen",teamCode:"SEN",teamColor:"#00853F",teamTextColor:"#FFFFFF",name:"Sadio Mané",firstName:"Sadio",position:"Forward",number:10,age:32,height:"175cm",club:"Al Nassr",foot:"Left",goals:38,assists:22,caps:98,worldCupGoals:1},
  {id:"sen-2",teamId:"sen",teamCode:"SEN",teamColor:"#00853F",teamTextColor:"#FFFFFF",name:"Idrissa Gueye",firstName:"Idrissa",position:"Midfielder",number:8,age:35,height:"174cm",club:"Everton",foot:"Right",goals:3,assists:6,caps:107,worldCupGoals:0},
  // Australia
  {id:"aus-1",teamId:"aus",teamCode:"AUS",teamColor:"#003087",teamTextColor:"#FFD700",name:"Mathew Ryan",firstName:"Mathew",position:"Goalkeeper",number:1,age:32,height:"184cm",club:"Real Sociedad",foot:"Right",goals:0,assists:0,caps:82,worldCupGoals:0},
  {id:"aus-2",teamId:"aus",teamCode:"AUS",teamColor:"#003087",teamTextColor:"#FFD700",name:"Mitchell Duke",firstName:"Mitchell",position:"Forward",number:19,age:33,height:"190cm",club:"Fagiano Okayama",foot:"Right",goals:18,assists:8,caps:43,worldCupGoals:1},
  // Ecuador
  {id:"ecu-1",teamId:"ecu",teamCode:"ECU",teamColor:"#FFD100",teamTextColor:"#003DA5",name:"Enner Valencia",firstName:"Enner",position:"Forward",number:13,age:34,height:"177cm",club:"Fenerbahçe",foot:"Right",goals:40,assists:15,caps:80,worldCupGoals:6},
  {id:"ecu-2",teamId:"ecu",teamCode:"ECU",teamColor:"#FFD100",teamTextColor:"#003DA5",name:"Moisés Caicedo",firstName:"Moisés",position:"Midfielder",number:10,age:22,height:"177cm",club:"Chelsea",foot:"Right",goals:5,assists:6,caps:35,worldCupGoals:0},
  // Switzerland
  {id:"sui-1",teamId:"sui",teamCode:"SUI",teamColor:"#FF0000",teamTextColor:"#FFFFFF",name:"Granit Xhaka",firstName:"Granit",position:"Midfielder",number:10,age:31,height:"185cm",club:"Bayer Leverkusen",foot:"Left",goals:14,assists:16,caps:122,worldCupGoals:0},
  {id:"sui-2",teamId:"sui",teamCode:"SUI",teamColor:"#FF0000",teamTextColor:"#FFFFFF",name:"Xherdan Shaqiri",firstName:"Xherdan",position:"Midfielder",number:23,age:32,height:"169cm",club:"Chicago Fire",foot:"Right",goals:32,assists:21,caps:125,worldCupGoals:4},
  // Croatia
  {id:"cro-1",teamId:"cro",teamCode:"CRO",teamColor:"#FF0000",teamTextColor:"#FFFFFF",name:"Luka Modrić",firstName:"Luka",position:"Midfielder",number:10,age:39,height:"172cm",club:"Real Madrid",foot:"Both",goals:24,assists:32,caps:176,worldCupGoals:3},
  {id:"cro-2",teamId:"cro",teamCode:"CRO",teamColor:"#FF0000",teamTextColor:"#FFFFFF",name:"Ivan Perišić",firstName:"Ivan",position:"Forward",number:4,age:35,height:"188cm",club:"Hajduk Split",foot:"Left",goals:34,assists:27,caps:135,worldCupGoals:5},
];

const TEAMS_STATIC = [
  {id:"arg",name:"Argentina",code:"ARG",flag:"ar",color:"#74ACDF",textColor:"#FFFFFF",rank:1,group:"J",points:0,played:0,won:0,drawn:0,lost:0,goalsFor:0,goalsAgainst:0,coach:"Lionel Scaloni",wonWorldCups:3},
  {id:"fra",name:"France",code:"FRA",flag:"fr",color:"#002395",textColor:"#FFFFFF",rank:2,group:"I",points:0,played:0,won:0,drawn:0,lost:0,goalsFor:0,goalsAgainst:0,coach:"Didier Deschamps",wonWorldCups:2},
  {id:"esp",name:"Spain",code:"ESP",flag:"es",color:"#AA151B",textColor:"#F1BF00",rank:3,group:"G",points:0,played:0,won:0,drawn:0,lost:0,goalsFor:0,goalsAgainst:0,coach:"Luis de la Fuente",wonWorldCups:1},
  {id:"eng",name:"England",code:"ENG",flag:"gb-eng",color:"#003090",textColor:"#FFFFFF",rank:4,group:"L",points:0,played:0,won:0,drawn:0,lost:0,goalsFor:0,goalsAgainst:0,coach:"Gareth Southgate",wonWorldCups:1},
  {id:"bra",name:"Brazil",code:"BRA",flag:"br",color:"#009C3B",textColor:"#FFD700",rank:5,group:"D",points:0,played:0,won:0,drawn:0,lost:0,goalsFor:0,goalsAgainst:0,coach:"Dorival Júnior",wonWorldCups:5},
  {id:"por",name:"Portugal",code:"POR",flag:"pt",color:"#006600",textColor:"#FFFFFF",rank:6,group:"K",points:0,played:0,won:0,drawn:0,lost:0,goalsFor:0,goalsAgainst:0,coach:"Roberto Martínez",wonWorldCups:0},
  {id:"ned",name:"Netherlands",code:"NED",flag:"nl",color:"#FF6600",textColor:"#FFFFFF",rank:7,group:"F",points:0,played:0,won:0,drawn:0,lost:0,goalsFor:0,goalsAgainst:0,coach:"Ronald Koeman",wonWorldCups:0},
  {id:"bel",name:"Belgium",code:"BEL",flag:"be",color:"#EF3340",textColor:"#FFFFFF",rank:8,group:"H",points:0,played:0,won:0,drawn:0,lost:0,goalsFor:0,goalsAgainst:0,coach:"Domenico Tedesco",wonWorldCups:0},
  {id:"ger",name:"Germany",code:"GER",flag:"de",color:"#000000",textColor:"#FFFFFF",rank:9,group:"E",points:0,played:0,won:0,drawn:0,lost:0,goalsFor:0,goalsAgainst:0,coach:"Julian Nagelsmann",wonWorldCups:4},
  {id:"uru",name:"Uruguay",code:"URU",flag:"uy",color:"#75AADB",textColor:"#FFFFFF",rank:10,group:"G",points:0,played:0,won:0,drawn:0,lost:0,goalsFor:0,goalsAgainst:0,coach:"Marcelo Bielsa",wonWorldCups:2},
  {id:"col",name:"Colombia",code:"COL",flag:"co",color:"#FCD116",textColor:"#003087",rank:11,group:"K",points:0,played:0,won:0,drawn:0,lost:0,goalsFor:0,goalsAgainst:0,coach:"Néstor Lorenzo",wonWorldCups:0},
  {id:"usa",name:"USA",code:"USA",flag:"us",color:"#002868",textColor:"#FFFFFF",rank:13,group:"C",points:0,played:0,won:0,drawn:0,lost:0,goalsFor:0,goalsAgainst:0,coach:"Gregg Berhalter",wonWorldCups:0},
  {id:"mex",name:"Mexico",code:"MEX",flag:"mx",color:"#006847",textColor:"#FFFFFF",rank:15,group:"A",points:0,played:0,won:0,drawn:0,lost:0,goalsFor:0,goalsAgainst:0,coach:"Javier Aguirre",wonWorldCups:0},
  {id:"jpn",name:"Japan",code:"JPN",flag:"jp",color:"#000080",textColor:"#FFFFFF",rank:17,group:"F",points:0,played:0,won:0,drawn:0,lost:0,goalsFor:0,goalsAgainst:0,coach:"Hajime Moriyasu",wonWorldCups:0},
  {id:"mar",name:"Morocco",code:"MAR",flag:"ma",color:"#C1272D",textColor:"#FFFFFF",rank:14,group:"D",points:0,played:0,won:0,drawn:0,lost:0,goalsFor:0,goalsAgainst:0,coach:"Walid Regragui",wonWorldCups:0},
  {id:"kor",name:"South Korea",code:"KOR",flag:"kr",color:"#C9151E",textColor:"#FFFFFF",rank:23,group:"A",points:0,played:0,won:0,drawn:0,lost:0,goalsFor:0,goalsAgainst:0,coach:"Hong Myung-bo",wonWorldCups:0},
  {id:"aus",name:"Australia",code:"AUS",flag:"au",color:"#003087",textColor:"#FFD700",rank:24,group:"C",points:0,played:0,won:0,drawn:0,lost:0,goalsFor:0,goalsAgainst:0,coach:"Tony Popovic",wonWorldCups:0},
  {id:"swe",name:"Sweden",code:"SWE",flag:"se",color:"#006AA7",textColor:"#FECC02",rank:26,group:"F",points:0,played:0,won:0,drawn:0,lost:0,goalsFor:0,goalsAgainst:0,coach:"Jon Dahl Tomasson",wonWorldCups:0},
  {id:"cro",name:"Croatia",code:"CRO",flag:"hr",color:"#FF0000",textColor:"#FFFFFF",rank:10,group:"L",points:0,played:0,won:0,drawn:0,lost:0,goalsFor:0,goalsAgainst:0,coach:"Zlatko Dalić",wonWorldCups:0},
  {id:"sui",name:"Switzerland",code:"SUI",flag:"ch",color:"#FF0000",textColor:"#FFFFFF",rank:19,group:"B",points:0,played:0,won:0,drawn:0,lost:0,goalsFor:0,goalsAgainst:0,coach:"Murat Yakın",wonWorldCups:0},
  {id:"nor",name:"Norway",code:"NOR",flag:"no",color:"#EF2B2D",textColor:"#FFFFFF",rank:30,group:"I",points:0,played:0,won:0,drawn:0,lost:0,goalsFor:0,goalsAgainst:0,coach:"Ståle Solbakken",wonWorldCups:0},
  {id:"sen",name:"Senegal",code:"SEN",flag:"sn",color:"#00853F",textColor:"#FFFFFF",rank:18,group:"I",points:0,played:0,won:0,drawn:0,lost:0,goalsFor:0,goalsAgainst:0,coach:"Aliou Cissé",wonWorldCups:0},
  {id:"can",name:"Canada",code:"CAN",flag:"ca",color:"#FF0000",textColor:"#FFFFFF",rank:48,group:"B",points:0,played:0,won:0,drawn:0,lost:0,goalsFor:0,goalsAgainst:0,coach:"Jesse Marsch",wonWorldCups:0},
  {id:"ecu",name:"Ecuador",code:"ECU",flag:"ec",color:"#FFD100",textColor:"#003DA5",rank:31,group:"E",points:0,played:0,won:0,drawn:0,lost:0,goalsFor:0,goalsAgainst:0,coach:"Sebastián Beccacece",wonWorldCups:0},
  {id:"gha",name:"Ghana",code:"GHA",flag:"gh",color:"#006B3F",textColor:"#FFFFFF",rank:42,group:"L",points:0,played:0,won:0,drawn:0,lost:0,goalsFor:0,goalsAgainst:0,coach:"Otto Addo",wonWorldCups:0},
  {id:"tur",name:"Turkey",code:"TUR",flag:"tr",color:"#E30A17",textColor:"#FFFFFF",rank:28,group:"C",points:0,played:0,won:0,drawn:0,lost:0,goalsFor:0,goalsAgainst:0,coach:"Vincenzo Montella",wonWorldCups:0},
  {id:"ira",name:"Iran",code:"IRN",flag:"ir",color:"#239F40",textColor:"#FFFFFF",rank:22,group:"H",points:0,played:0,won:0,drawn:0,lost:0,goalsFor:0,goalsAgainst:0,coach:"Amir Ghalenoei",wonWorldCups:0},
  {id:"sco",name:"Scotland",code:"SCO",flag:"gb-sct",color:"#005EB8",textColor:"#FFFFFF",rank:35,group:"D",points:0,played:0,won:0,drawn:0,lost:0,goalsFor:0,goalsAgainst:0,coach:"Steve Clarke",wonWorldCups:0},
  {id:"alg",name:"Algeria",code:"ALG",flag:"dz",color:"#006233",textColor:"#FFFFFF",rank:34,group:"J",points:0,played:0,won:0,drawn:0,lost:0,goalsFor:0,goalsAgainst:0,coach:"Vladimir Petkovic",wonWorldCups:0},
  {id:"par",name:"Paraguay",code:"PAR",flag:"py",color:"#D52B1E",textColor:"#FFFFFF",rank:47,group:"C",points:0,played:0,won:0,drawn:0,lost:0,goalsFor:0,goalsAgainst:0,coach:"Daniel Garnero",wonWorldCups:0},
];

// ── Main function handler ─────────────────────────────────────────────────────
export default async ({ req, res, log, error }) => {
  const path = req.path || "/";
  const method = (req.method || "GET").toUpperCase();
  const query = req.query || {};

  const CORS = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Content-Type": "application/json",
  };

  const json = (data, status = 200) => res.send(JSON.stringify(data), status, CORS);

  if (method === "OPTIONS") return res.send("", 204, CORS);

  try {
    // GET /api/healthz
    if (path.endsWith("/healthz") && method === "GET") {
      return json({ status: "ok" });
    }

    // GET /api/matches
    if (path.endsWith("/matches") && method === "GET") {
      const [todayMatches, allMatches] = await Promise.all([fetchToday(), fetchAllGroupStage()]);
      const todayMap = new Map(todayMatches.map(m => [m.id, m]));
      let merged = allMatches.map(m => todayMap.get(m.id) || m);

      const status = query.status;
      const group = query.group;
      if (status && status !== "all") merged = merged.filter(m => m.status === status);
      if (group) merged = merged.filter(m => m.group.toLowerCase().includes(group.toLowerCase()));

      const ORDER = { live: 0, finished: 1, upcoming: 2 };
      merged.sort((a, b) => {
        if (ORDER[a.status] !== ORDER[b.status]) return ORDER[a.status] - ORDER[b.status];
        return 0;
      });
      return json({ matches: merged, total: merged.length });
    }

    // GET /api/matches/:id
    const matchIdMatch = path.match(/\/matches\/([^/]+)$/);
    if (matchIdMatch && method === "GET") {
      const all = await fetchAllGroupStage();
      const match = all.find(m => m.id === matchIdMatch[1]);
      if (!match) return json({ error: "Match not found" }, 404);
      return json(match);
    }

    // GET /api/teams
    if (path.endsWith("/teams") && method === "GET") {
      try {
        let teams = await fetchTeams();
        const group = query.group;
        if (group) teams = teams.filter(t => t.group.toLowerCase().includes(group.toLowerCase()));
        teams.sort((a, b) => a.group.localeCompare(b.group) || a.rank - b.rank);
        return json({ teams, total: teams.length });
      } catch {
        // Fallback to static data
        let teams = [...TEAMS_STATIC];
        const group = query.group;
        if (group) teams = teams.filter(t => t.group && t.group.toLowerCase().includes(group.toLowerCase()));
        return json({ teams, total: teams.length });
      }
    }

    // GET /api/teams/:id
    const teamIdMatch = path.match(/\/teams\/([^/]+)$/);
    if (teamIdMatch && method === "GET") {
      try {
        const teams = await fetchTeams();
        const id = teamIdMatch[1].toLowerCase();
        const team = teams.find(t => t.id === id || t.code.toLowerCase() === id);
        if (!team) return json({ error: "Team not found" }, 404);
        const players = PLAYERS.filter(p => p.teamId === team.id || p.teamCode === team.code);
        return json({ team, players });
      } catch {
        const id = teamIdMatch[1].toLowerCase();
        const team = TEAMS_STATIC.find(t => t.id === id || t.code.toLowerCase() === id);
        if (!team) return json({ error: "Team not found" }, 404);
        const players = PLAYERS.filter(p => p.teamId === team.id || p.teamCode === team.code);
        return json({ team, players });
      }
    }

    // GET /api/players
    if (path.endsWith("/players") && method === "GET") {
      const teamId = query.teamId;
      const position = query.position;
      let results = [...PLAYERS].sort((a, b) => b.goals - a.goals || b.assists - a.assists);
      if (teamId) results = results.filter(p => p.teamId === teamId);
      if (position) results = results.filter(p => p.position.toLowerCase() === position.toLowerCase());
      return json({ players: results, total: results.length });
    }

    // GET /api/players/:id
    const playerIdMatch = path.match(/\/players\/([^/]+)$/);
    if (playerIdMatch && method === "GET") {
      const player = PLAYERS.find(p => p.id === playerIdMatch[1]);
      if (!player) return json({ error: "Player not found" }, 404);
      const team = TEAMS_STATIC.find(t => t.id === player.teamId);
      return json({ player, team });
    }

    // GET /api/news
    if (path.endsWith("/news") && method === "GET") {
      if (newsCache && Date.now() - newsCache.fetchedAt < NEWS_CACHE_TTL) {
        return json({ articles: newsCache.data, cached: true });
      }
      const apiKey = process.env.NEWS_API_KEY;
      if (!apiKey) return json({ error: "News service not configured" }, 500);

      const [newsApiResult, guardianResult, bbcResult] = await Promise.allSettled([
        fetchNewsApi(apiKey), fetchGuardian(), fetchBbcRss(),
      ]);

      const items = [
        ...(guardianResult.status === "fulfilled" ? guardianResult.value : []),
        ...(bbcResult.status === "fulfilled" ? bbcResult.value : []),
        ...(newsApiResult.status === "fulfilled" ? newsApiResult.value : []),
      ];

      const seen = new Set();
      const merged = [];
      for (const item of items) {
        const key = item.title.slice(0, 55).toLowerCase().replace(/[^a-z0-9]/g, "");
        if (!seen.has(key) && item.title.length > 10) { seen.add(key); merged.push(item); }
      }

      newsCache = { data: merged, fetchedAt: Date.now() };
      return json({ articles: merged, cached: false });
    }

    // GET /api/squads
    if (path.endsWith("/squads") && method === "GET") {
      return json({ squads: [], total: 0, message: "Squad data not available" });
    }

    // GET /api/squads/:tla
    const squadMatch = path.match(/\/squads\/([^/]+)$/);
    if (squadMatch && method === "GET") {
      return json({ error: "Squad data not available" }, 503);
    }

    // POST /api/ai/chat
    if (path.endsWith("/ai/chat") && method === "POST") {
      let body = req.body;
      if (typeof body === "string") {
        try { body = JSON.parse(body); } catch { return json({ error: "Invalid JSON body" }, 400); }
      }
      const messages = body?.messages;
      if (!messages || !Array.isArray(messages)) return json({ error: "messages array required" }, 400);

      const groqKey = process.env.GROQ_API_KEY;
      if (!groqKey) return json({ error: "AI service not configured" }, 500);

      let liveContext = "";
      try {
        const [today, all] = await Promise.all([fetchToday(), fetchAllGroupStage()]);
        const todayMap = new Map(today.map(m => [m.id, m]));
        liveContext = buildLiveContext(all.map(m => todayMap.get(m.id) || m));
      } catch { liveContext = "Live data temporarily unavailable."; }

      const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${groqKey}` },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [
            {
              role: "system",
              content: `You are an expert FIFA World Cup 2026 assistant inside the World Cup Companion app. You have real-time data from the ESPN API.

REAL-TIME TOURNAMENT DATA:
${liveContext}

TOURNAMENT INFO:
- Host nations: USA, Mexico, Canada — 16 venues across North America
- 48 teams across 12 groups (A–L), first 48-team World Cup
- Opening match: Mexico vs South Africa — June 11, 2026 at Estadio Banorte, Mexico City
- Group stage: June 11 – July 3, 2026
- Round of 32: July 6–9 | Round of 16: July 11–13 | Quarters: July 15–16 | Semis: July 18–19
- Final: MetLife Stadium, East Rutherford NJ — July 19, 2026

Answer concisely (2-4 sentences for facts, short paragraph for complex topics). Use real-time data for scores. If unsure, say so.`,
            },
            ...messages,
          ],
          max_tokens: 600,
          temperature: 0.7,
        }),
      });

      if (!groqRes.ok) {
        const errText = await groqRes.text();
        error("Groq API error: " + errText.slice(0, 200));
        return json({ error: "AI upstream error" }, 502);
      }

      const data = await groqRes.json();
      return json({ content: data.choices?.[0]?.message?.content || "" });
    }

    return json({ error: "Not Found" }, 404);

  } catch (err) {
    error("Unhandled error: " + (err?.message || String(err)));
    return json({ error: "Internal Server Error" }, 500);
  }
};
