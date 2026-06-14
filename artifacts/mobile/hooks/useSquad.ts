import { useEffect, useState } from "react";

import { apiUrl } from "@/lib/api";

export interface SquadPlayer {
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

export interface SquadTeam {
  id: number;
  name: string;
  shortName: string;
  tla: string;
  crest: string;
  players: SquadPlayer[];
}

export function useSquad(tla: string | undefined) {
  const [squad, setSquad] = useState<SquadTeam | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!tla) return;
    setLoading(true);
    setError(null);
    setSquad(null);

    fetch(apiUrl(`/api/squads/${tla}`))
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json() as Promise<{ squad: SquadTeam }>;
      })
      .then((data) => {
        setSquad(data.squad);
        setLoading(false);
      })
      .catch(() => {
        setError("Could not load squad — check connection");
        setLoading(false);
      });
  }, [tla]);

  return { squad, loading, error };
}
