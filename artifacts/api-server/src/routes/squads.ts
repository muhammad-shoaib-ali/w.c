import { Router } from "express";
import { fetchAllSquads } from "../lib/footballData";

const router = Router();

router.get("/squads", async (req, res) => {
  try {
    const squads = await fetchAllSquads();
    const light = squads.map(({ players, ...rest }) => ({
      ...rest,
      playerCount: players.length,
    }));
    res.json({ squads: light, total: light.length });
  } catch (err: unknown) {
    req.log.error({ err }, "Failed to fetch squads");
    res.status(502).json({ error: "Could not fetch squad data from football-data.org" });
  }
});

router.get("/squads/:tla", async (req, res) => {
  try {
    const squads = await fetchAllSquads();
    const team = squads.find(
      (t) => t.tla.toLowerCase() === req.params.tla.toLowerCase()
    );
    if (!team) {
      res.status(404).json({ error: `Squad not found for ${req.params.tla}` });
      return;
    }
    res.json({ squad: team });
  } catch (err: unknown) {
    req.log.error({ err }, "Failed to fetch squad");
    res.status(502).json({ error: "Could not fetch squad data from football-data.org" });
  }
});

export default router;
