import { Router } from "express";
import { fetchTeams, fetchAllGroupStage } from "../lib/espn";
import { PLAYERS } from "../data/worldcup2026";

const router = Router();

router.get("/teams", async (req, res) => {
  const { group } = req.query as { group?: string };
  try {
    let teams = await fetchTeams();
    if (group) {
      teams = teams.filter((t) => t.group.toLowerCase().includes(group.toLowerCase()));
    }
    // Sort by group, then by rank
    teams.sort((a, b) => a.group.localeCompare(b.group) || a.rank - b.rank);
    res.json({ teams, total: teams.length });
  } catch (err) {
    req.log.error({ err }, "Failed to fetch teams from ESPN");
    res.status(502).json({ error: "Could not fetch team data" });
  }
});

router.get("/teams/:id", async (req, res) => {
  try {
    const teams = await fetchTeams();
    const team = teams.find((t) => t.id === req.params.id || t.code.toLowerCase() === req.params.id.toLowerCase());
    if (!team) {
      res.status(404).json({ error: "Team not found" });
      return;
    }
    const players = PLAYERS.filter((p) => p.teamId === team.id || p.teamCode === team.code);
    res.json({ team, players });
  } catch (err) {
    res.status(502).json({ error: "Could not fetch team data" });
  }
});

export default router;
