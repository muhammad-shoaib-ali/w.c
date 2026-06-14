import { Router } from "express";
import { fetchAllGroupStage, fetchToday, buildLiveContext } from "../lib/espn";

const router = Router();

router.post("/ai/chat", async (req, res) => {
  const { messages } = req.body as { messages: { role: string; content: string }[] };

  if (!messages || !Array.isArray(messages)) {
    res.status(400).json({ error: "messages array required" });
    return;
  }

  const groqKey = process.env.GROQ_API_KEY;
  if (!groqKey) {
    res.status(500).json({ error: "AI service not configured" });
    return;
  }

  // Fetch real live data for AI context
  let liveContext = "";
  try {
    const [today, all] = await Promise.all([fetchToday(), fetchAllGroupStage()]);
    const todayMap = new Map(today.map((m) => [m.id, m]));
    const merged = all.map((m) => todayMap.get(m.id) ?? m);
    liveContext = buildLiveContext(merged);
  } catch {
    liveContext = "Live data temporarily unavailable.";
  }

  try {
    const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${groqKey}`,
      },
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

Groups:
A: Mexico, South Africa, South Korea, Czechia
B: Canada, Bosnia & Herz., Qatar, Switzerland
C: USA, Paraguay, Australia, Turkey
D: Brazil, Morocco, Scotland, Haiti
E: Germany, Curaçao, Ivory Coast, Ecuador
F: Netherlands, Japan, Sweden, Tunisia
G: Spain, Cape Verde, Saudi Arabia, Uruguay
H: Belgium, Egypt, Iran, New Zealand
I: France, Senegal, Norway, Iraq
J: Argentina, Algeria, Austria, Jordan
K: Portugal, DR Congo, Uzbekistan, Colombia
L: England, Croatia, Ghana, Panama

Answer concisely (2-4 sentences for facts, short paragraph for complex topics). Use the real-time data above for scores and schedules. If asked about something you don't know, say so honestly.`,
          },
          ...messages,
        ],
        max_tokens: 600,
        temperature: 0.7,
      }),
    });

    if (!groqRes.ok) {
      const errText = await groqRes.text();
      req.log.error({ status: groqRes.status, body: errText }, "Groq API error");
      res.status(502).json({ error: "AI upstream error" });
      return;
    }

    const data = (await groqRes.json()) as { choices: { message: { content: string } }[] };
    res.json({ content: data.choices?.[0]?.message?.content ?? "" });
  } catch (err) {
    req.log.error({ err }, "Failed to call Groq");
    res.status(500).json({ error: "Internal error" });
  }
});

export default router;
