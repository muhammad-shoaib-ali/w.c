import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";

interface Provider {
  id: string;
  name: string;
  region: string;
  type: string;
  status: "available" | "subscribe" | "unavailable";
  url?: string;
}

const BROADCASTERS: Provider[] = [
  { id: "fox", name: "FOX Sports", region: "USA", type: "TV Network", status: "available", url: "https://www.foxsports.com" },
  { id: "telemundo", name: "Telemundo", region: "USA (Spanish)", type: "TV Network", status: "available", url: "https://www.telemundo.com" },
  { id: "tsn", name: "TSN", region: "Canada", type: "TV Network", status: "available", url: "https://www.tsn.ca" },
  { id: "azteca", name: "TV Azteca", region: "Mexico", type: "TV Network", status: "available" },
  { id: "bbc", name: "BBC Sport", region: "UK", type: "TV Network", status: "subscribe" },
  { id: "itv", name: "ITV", region: "UK", type: "TV Network", status: "subscribe" },
  { id: "beinsport", name: "beIN Sports", region: "MENA", type: "Sports Network", status: "subscribe" },
];

const STREAMING: Provider[] = [
  { id: "youtubetv", name: "YouTube TV", region: "USA", type: "Streaming", status: "subscribe", url: "https://tv.youtube.com" },
  { id: "peacock", name: "Peacock", region: "USA", type: "Streaming", status: "subscribe", url: "https://peacocktv.com" },
  { id: "fubo", name: "FuboTV", region: "USA / Canada", type: "Streaming", status: "subscribe", url: "https://fubo.tv" },
  { id: "itvx", name: "ITVX", region: "UK", type: "Streaming", status: "subscribe" },
  { id: "cbcsports", name: "CBC Sports", region: "Canada", type: "Streaming", status: "available", url: "https://www.cbc.ca/sports" },
  { id: "vix", name: "ViX", region: "Latin America", type: "Streaming", status: "subscribe" },
];

function ProviderCard({ provider }: { provider: Provider }) {
  const colors = useColors();

  const handlePress = () => {
    if (provider.url && provider.status !== "unavailable") {
      Linking.openURL(provider.url);
    }
  };

  const btnColor =
    provider.status === "available"
      ? colors.info
      : provider.status === "subscribe"
      ? "transparent"
      : colors.muted;

  const btnTextColor =
    provider.status === "available"
      ? "#FFFFFF"
      : provider.status === "subscribe"
      ? colors.foreground
      : colors.mutedForeground;

  const btnLabel =
    provider.status === "available" ? "Watch" : provider.status === "subscribe" ? "Subscribe" : "Unavailable";

  return (
    <View style={[styles.providerCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[styles.providerLogo, { backgroundColor: colors.muted }]}>
        <Feather name="tv" size={20} color={colors.primary} />
      </View>
      <View style={styles.providerInfo}>
        <Text style={[styles.providerName, { color: colors.foreground }]}>{provider.name}</Text>
        <Text style={[styles.providerMeta, { color: colors.mutedForeground }]}>
          {provider.region} · {provider.type}
        </Text>
      </View>
      <Pressable
        style={[
          styles.providerBtn,
          {
            backgroundColor: btnColor,
            borderColor: provider.status === "subscribe" ? colors.border : btnColor,
            borderWidth: 1,
          },
        ]}
        onPress={handlePress}
        disabled={provider.status === "unavailable"}
      >
        <Text style={[styles.providerBtnText, { color: btnTextColor }]}>{btnLabel}</Text>
      </Pressable>
    </View>
  );
}

export default function WatchScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : insets.bottom;

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingTop: topPad + 8, paddingBottom: bottomPad + 24 }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.titleRow}>
        <Pressable onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.title, { color: colors.foreground }]}>Watch Live</Text>
      </View>

      {/* Banner */}
      <View style={[styles.banner, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
        <Feather name="info" size={18} color={colors.primary} />
        <Text style={[styles.bannerText, { color: colors.mutedForeground }]}>
          Broadcasting options shown below. Availability may vary based on your region and subscription.
        </Text>
      </View>

      {/* Official Broadcasters */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Official Broadcasters</Text>
        {BROADCASTERS.map((p) => (
          <ProviderCard key={p.id} provider={p} />
        ))}
      </View>

      {/* Streaming Services */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Streaming Services</Text>
        {STREAMING.map((p) => (
          <ProviderCard key={p.id} provider={p} />
        ))}
      </View>

      <Text style={[styles.disclaimer, { color: colors.mutedForeground }]}>
        Streaming rights vary by country. We recommend checking your local broadcaster for official coverage details.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 16 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 14, marginBottom: 16 },
  title: { fontSize: 24, fontFamily: "Inter_700Bold" },
  banner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginBottom: 24,
  },
  bannerText: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 19 },
  section: { marginBottom: 24, gap: 8 },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_700Bold", marginBottom: 4 },
  providerCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  providerLogo: { width: 44, height: 44, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  providerInfo: { flex: 1, gap: 3 },
  providerName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  providerMeta: { fontSize: 12, fontFamily: "Inter_400Regular" },
  providerBtn: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20 },
  providerBtnText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  disclaimer: { fontSize: 12, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 18 },
});
