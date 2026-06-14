import { Router } from "express";
import { PLAYERS, TEAMS } from "../data/worldcup2026";

const router = Router();

router.get("/players", (req, res) => {
  const { teamId, position } = req.query as { teamId?: string; position?: string };
  let results = [...PLAYERS].sort((a, b) => b.goals - a.goals || b.assists - a.assists);
  if (teamId) results = results.filter((p) => p.teamId === teamId);
  if (position) results = results.filter((p) => p.position.toLowerCase() === position.toLowerCase());
  res.json({ players: results, total: results.length });
});

router.get("/players/:id", (req, res) => {
  const player = PLAYERS.find((p) => p.id === req.params.id);
  if (!player) {
    res.status(404).json({ error: "Player not found" });
    return;
  }
  const team = TEAMS.find((t) => t.id === player.teamId);
  res.json({ player, team });
});

export default router;
