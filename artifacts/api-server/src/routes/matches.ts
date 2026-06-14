import { Router } from "express";
import { fetchAllGroupStage, fetchToday } from "../lib/espn";

const router = Router();

router.get("/matches", async (req, res) => {
  const { status, group } = req.query as { status?: string; group?: string };

  try {
    // Fetch today's matches for live data + full group stage schedule
    const [todayMatches, allMatches] = await Promise.all([
      fetchToday(),
      fetchAllGroupStage(),
    ]);

    // Merge today's live data into the full schedule
    const todayMap = new Map(todayMatches.map((m) => [m.id, m]));
    const merged = allMatches.map((m) => todayMap.get(m.id) ?? m);

    let results = merged;

    if (status && status !== "all") {
      results = results.filter((m) => m.status === status);
    }

    if (group) {
      const g = group.toLowerCase();
      results = results.filter((m) => m.group.toLowerCase().includes(g));
    }

    // Sort: live first, then finished (newest first), then upcoming (soonest first)
    results.sort((a, b) => {
      const order = { live: 0, finished: 1, upcoming: 2 };
      if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status];
      return 0;
    });

    res.json({ matches: results, total: results.length });
  } catch (err) {
    req.log.error({ err }, "Failed to fetch matches from ESPN");
    res.status(502).json({ error: "Could not fetch match data" });
  }
});

router.get("/matches/:id", async (req, res) => {
  try {
    const all = await fetchAllGroupStage();
    const match = all.find((m) => m.id === req.params.id);
    if (!match) {
      res.status(404).json({ error: "Match not found" });
      return;
    }
    res.json(match);
  } catch (err) {
    res.status(502).json({ error: "Could not fetch match data" });
  }
});

export default router;
