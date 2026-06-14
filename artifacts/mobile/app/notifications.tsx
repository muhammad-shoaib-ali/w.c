import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { FlatList, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Notification, useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

function NotifIcon({ type, colors }: { type: Notification["type"]; colors: ReturnType<typeof import("@/hooks/useColors").useColors> }) {
  const iconMap: Record<Notification["type"], { name: keyof typeof import("@expo/vector-icons").Feather.glyphMap; color: string }> = {
    goal: { name: "target", color: colors.primary },
    card: { name: "credit-card", color: colors.live },
    news: { name: "file-text", color: colors.info },
    match: { name: "calendar", color: colors.mutedForeground },
  };
  const { name, color } = iconMap[type];
  return (
    <View style={[styles.iconWrap, { backgroundColor: color + "20" }]}>
      <Feather name={name} size={18} color={color} />
    </View>
  );
}

export default function NotificationsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { notifications, markNotificationRead, unreadCount } = useApp();

  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : insets.bottom;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 8 }]}>
        <View style={styles.titleRow}>
          <Pressable onPress={() => router.back()}>
            <Feather name="arrow-left" size={22} color={colors.foreground} />
          </Pressable>
          <Text style={[styles.title, { color: colors.foreground }]}>Notifications</Text>
        </View>
        {unreadCount > 0 && (
          <Text style={[styles.unreadCount, { color: colors.mutedForeground }]}>
            {unreadCount} unread
          </Text>
        )}
      </View>

      <FlatList
        data={notifications}
        keyExtractor={(n) => n.id}
        contentContainerStyle={[styles.list, { paddingBottom: bottomPad + 24 }]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="bell-off" size={36} color={colors.muted} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No notifications yet</Text>
          </View>
        }
        renderItem={({ item: notif }) => (
          <Pressable
            style={[
              styles.notifRow,
              {
                backgroundColor: notif.read ? colors.card : colors.secondary,
                borderColor: notif.read ? colors.border : colors.primary + "30",
              },
            ]}
            onPress={() => {
              markNotificationRead(notif.id);
              if (notif.matchId) router.push(`/match/${notif.matchId}`);
              else if (notif.newsId) router.push(`/article/${notif.newsId}`);
            }}
          >
            <NotifIcon type={notif.type} colors={colors} />
            <View style={styles.notifContent}>
              <Text style={[styles.notifTitle, { color: colors.foreground }]}>{notif.title}</Text>
              <Text style={[styles.notifDesc, { color: colors.mutedForeground }]} numberOfLines={2}>
                {notif.description}
              </Text>
              <Text style={[styles.notifTime, { color: colors.mutedForeground }]}>{notif.timeAgo}</Text>
            </View>
            {!notif.read && <View style={[styles.unreadDot, { backgroundColor: colors.primary }]} />}
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: 16, paddingBottom: 12, gap: 4 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 14 },
  title: { fontSize: 24, fontFamily: "Inter_700Bold" },
  unreadCount: { fontSize: 13, fontFamily: "Inter_400Regular", marginLeft: 36 },
  list: { paddingHorizontal: 16, paddingTop: 8, gap: 8 },
  notifRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  iconWrap: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", marginTop: 2 },
  notifContent: { flex: 1, gap: 4 },
  notifTitle: { fontSize: 14, fontFamily: "Inter_700Bold" },
  notifDesc: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 18 },
  notifTime: { fontSize: 12, fontFamily: "Inter_400Regular" },
  unreadDot: { width: 8, height: 8, borderRadius: 4, marginTop: 6 },
  empty: { alignItems: "center", justifyContent: "center", paddingVertical: 80, gap: 12 },
  emptyText: { fontSize: 15, fontFamily: "Inter_500Medium" },
});
