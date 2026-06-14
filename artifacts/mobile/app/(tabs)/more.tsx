import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

interface MenuItem {
  label: string;
  icon: keyof typeof Feather.glyphMap;
  route: string;
  badge?: number;
}

const SECTIONS: { title: string; items: MenuItem[] }[] = [
  {
    title: "Tournament",
    items: [
      { label: "Teams", icon: "shield", route: "/teams" },
      { label: "Players", icon: "users", route: "/players" },
      { label: "World Cup History", icon: "award", route: "/history" },
    ],
  },
  {
    title: "Media",
    items: [
      { label: "Watch Live", icon: "tv", route: "/watch" },
    ],
  },
  {
    title: "App",
    items: [
      { label: "Notifications", icon: "bell", route: "/notifications" },
    ],
  },
];

export default function MoreScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { unreadCount } = useApp();

  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : insets.bottom;

  const getMenuItem = (item: MenuItem) => {
    if (item.route === "/notifications") {
      return { ...item, badge: unreadCount > 0 ? unreadCount : undefined };
    }
    return item;
  };

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingTop: topPad + 8, paddingBottom: bottomPad + 90 }]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.title, { color: colors.foreground }]}>More</Text>

      {/* Trophy Card */}
      <View style={[styles.trophyCard, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
        <View style={styles.trophyLeft}>
          <Text style={[styles.trophyTitle, { color: colors.primary }]}>World Cup 2026</Text>
          <Text style={[styles.trophySubtitle, { color: colors.mutedForeground }]}>
            USA · Canada · Mexico
          </Text>
          <Text style={[styles.trophyDate, { color: colors.mutedForeground }]}>
            Jun 11 – Jul 19, 2026
          </Text>
        </View>
        <View style={[styles.trophyIcon, { backgroundColor: colors.muted }]}>
          <Feather name="award" size={32} color={colors.primary} />
        </View>
      </View>

      {/* Menu Sections */}
      {SECTIONS.map((section) => (
        <View key={section.title} style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>{section.title.toUpperCase()}</Text>
          <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {section.items.map((rawItem, idx) => {
              const item = getMenuItem(rawItem);
              const isLast = idx === section.items.length - 1;
              return (
                <View key={item.label}>
                  <Pressable
                    style={({ pressed }) => [styles.menuItem, { opacity: pressed ? 0.7 : 1 }]}
                    onPress={() => router.push(item.route as any)}
                  >
                    <View style={[styles.menuIconWrap, { backgroundColor: colors.muted }]}>
                      <Feather name={item.icon} size={18} color={colors.primary} />
                    </View>
                    <Text style={[styles.menuLabel, { color: colors.foreground }]}>{item.label}</Text>
                    <View style={styles.menuRight}>
                      {item.badge && item.badge > 0 ? (
                        <View style={[styles.badge, { backgroundColor: colors.live }]}>
                          <Text style={styles.badgeText}>{item.badge}</Text>
                        </View>
                      ) : null}
                      <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
                    </View>
                  </Pressable>
                  {!isLast && <View style={[styles.divider, { backgroundColor: colors.border }]} />}
                </View>
              );
            })}
          </View>
        </View>
      ))}

      {/* Stats Footer */}
      <View style={[styles.statsRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
        {[{ label: "Teams", value: "48" }, { label: "Venues", value: "16" }, { label: "Matches", value: "104" }].map(
          (s, i) => (
            <View key={s.label} style={[styles.statItem, i < 2 && { borderRightColor: "transparent" }]}>
              <Text style={[styles.statValue, { color: colors.primary }]}>{s.value}</Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{s.label}</Text>
            </View>
          )
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 16 },
  title: { fontSize: 26, fontFamily: "Inter_700Bold", marginBottom: 16 },
  trophyCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  trophyLeft: { gap: 4 },
  trophyTitle: { fontSize: 20, fontFamily: "Inter_700Bold" },
  trophySubtitle: { fontSize: 13, fontFamily: "Inter_500Medium" },
  trophyDate: { fontSize: 12, fontFamily: "Inter_400Regular" },
  trophyIcon: { width: 60, height: 60, borderRadius: 30, alignItems: "center", justifyContent: "center" },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 11, fontFamily: "Inter_700Bold", letterSpacing: 1.2, marginBottom: 8 },
  sectionCard: { borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
  },
  menuIconWrap: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  menuLabel: { flex: 1, fontSize: 15, fontFamily: "Inter_500Medium" },
  menuRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  badge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 10, minWidth: 20, alignItems: "center" },
  badgeText: { color: "#FFFFFF", fontSize: 11, fontFamily: "Inter_700Bold" },
  divider: { height: 1, marginLeft: 62 },
  statsRow: {
    flexDirection: "row",
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
  },
  statItem: { flex: 1, alignItems: "center", paddingVertical: 16, gap: 4 },
  statValue: { fontSize: 22, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 11, fontFamily: "Inter_500Medium" },
});
