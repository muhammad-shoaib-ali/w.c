import { Feather } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/useColors";
import FlagImage from "./FlagImage";

interface CountdownTimerProps {
  targetDate: Date;
  teamAFlag?: string;
  teamAName?: string;
  teamBFlag?: string;
  teamBName?: string;
  label?: string;
}

function getTimeLeft(target: Date) {
  const diff = target.getTime() - Date.now();
  if (diff <= 0) return { days: 0, hours: 0, mins: 0, secs: 0 };
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const secs = Math.floor((diff % (1000 * 60)) / 1000);
  return { days, hours, mins, secs };
}

function Pad(n: number) {
  return String(n).padStart(2, "0");
}

export default function CountdownTimer({
  targetDate,
  teamAFlag,
  teamBFlag,
  teamAName = "Team A",
  teamBName = "Team B",
}: CountdownTimerProps) {
  const colors = useColors();
  const [t, setT] = useState(getTimeLeft(targetDate));

  useEffect(() => {
    const iv = setInterval(() => setT(getTimeLeft(targetDate)), 1000);
    return () => clearInterval(iv);
  }, [targetDate]);

  return (
    <View style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}>
      {/* Match info row */}
      <View style={styles.matchRow}>
        <View style={styles.teamSide}>
          {teamAFlag && <FlagImage iso2={teamAFlag} size={22} />}
          <Text style={[styles.teamName, { color: colors.foreground }]} numberOfLines={1}>
            {teamAName}
          </Text>
        </View>
        <View style={[styles.vsChip, { backgroundColor: colors.muted }]}>
          <Text style={[styles.vsText, { color: colors.mutedForeground }]}>VS</Text>
        </View>
        <View style={[styles.teamSide, { justifyContent: "flex-end" }]}>
          <Text style={[styles.teamName, { color: colors.foreground }]} numberOfLines={1}>
            {teamBName}
          </Text>
          {teamBFlag && <FlagImage iso2={teamBFlag} size={22} />}
        </View>
      </View>

      {/* Countdown row */}
      <View style={styles.timerRow}>
        <Feather name="clock" size={13} color={colors.primary} />
        <Text style={[styles.timerLabel, { color: colors.mutedForeground }]}>Kickoff in</Text>
        <View style={styles.unitRow}>
          <View style={[styles.unit, { backgroundColor: colors.muted }]}>
            <Text style={[styles.unitVal, { color: colors.primary }]}>{Pad(t.days)}</Text>
            <Text style={[styles.unitLabel, { color: colors.mutedForeground }]}>d</Text>
          </View>
          <Text style={[styles.colon, { color: colors.primary }]}>:</Text>
          <View style={[styles.unit, { backgroundColor: colors.muted }]}>
            <Text style={[styles.unitVal, { color: colors.primary }]}>{Pad(t.hours)}</Text>
            <Text style={[styles.unitLabel, { color: colors.mutedForeground }]}>h</Text>
          </View>
          <Text style={[styles.colon, { color: colors.primary }]}>:</Text>
          <View style={[styles.unit, { backgroundColor: colors.muted }]}>
            <Text style={[styles.unitVal, { color: colors.primary }]}>{Pad(t.mins)}</Text>
            <Text style={[styles.unitLabel, { color: colors.mutedForeground }]}>m</Text>
          </View>
          <Text style={[styles.colon, { color: colors.primary }]}>:</Text>
          <View style={[styles.unit, { backgroundColor: colors.muted }]}>
            <Text style={[styles.unitVal, { color: colors.primary }]}>{Pad(t.secs)}</Text>
            <Text style={[styles.unitLabel, { color: colors.mutedForeground }]}>s</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
  },
  matchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  teamSide: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  teamName: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    flexShrink: 1,
  },
  vsChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  vsText: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    letterSpacing: 1,
  },
  timerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  timerLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  unitRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 4,
  },
  unit: {
    flexDirection: "row",
    alignItems: "baseline",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 1,
  },
  unitVal: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  unitLabel: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
  },
  colon: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
  },
});
