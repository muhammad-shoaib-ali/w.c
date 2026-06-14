import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import AdBanner from "@/components/AdBanner";
import NewsCard from "@/components/NewsCard";
import { NewsItem, useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const FILTERS = ["All", "Tournament", "Transfers", "Injuries"];

export default function NewsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { news, newsLoading, newsError, refreshNews } = useApp();
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : insets.bottom;

  const filtered: NewsItem[] = news.filter((item) => {
    const matchesFilter =
      filter === "All" || item.tags.includes(filter as "Tournament" | "Transfers" | "Injuries");
    const matchesQuery =
      query.length === 0 ||
      item.title.toLowerCase().includes(query.toLowerCase()) ||
      item.source.toLowerCase().includes(query.toLowerCase());
    return matchesFilter && matchesQuery;
  });

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshNews();
    setRefreshing(false);
  };

  const ListHeader = (
    <View style={[styles.stickyHeader, { backgroundColor: colors.background }]}>
      <View style={[styles.titleRow, { paddingTop: topPad + 8 }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>News</Text>
        <View style={styles.titleRight}>
          {newsLoading && !refreshing && (
            <ActivityIndicator size="small" color={colors.primary} />
          )}
          <Pressable
            onPress={handleRefresh}
            style={({ pressed }) => [styles.refreshBtn, { opacity: pressed ? 0.6 : 1 }]}
          >
            <Feather name="refresh-cw" size={16} color={colors.mutedForeground} />
          </Pressable>
        </View>
      </View>

      {newsError ? (
        <View style={[styles.errorBanner, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="wifi-off" size={13} color={colors.mutedForeground} />
          <Text style={[styles.errorText, { color: colors.mutedForeground }]}>{newsError}</Text>
        </View>
      ) : null}

      {/* Search bar */}
      <View style={[styles.searchBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Feather name="search" size={15} color={colors.mutedForeground} />
        <TextInput
          style={[styles.searchInput, { color: colors.foreground }]}
          placeholder="Search news..."
          placeholderTextColor={colors.mutedForeground}
          value={query}
          onChangeText={setQuery}
        />
        {query.length > 0 && (
          <Pressable onPress={() => setQuery("")}>
            <Feather name="x" size={15} color={colors.mutedForeground} />
          </Pressable>
        )}
      </View>

      {/* Filter chips — same block as search, no floating overlap */}
      <View style={styles.chipsRow}>
        {FILTERS.map((option) => {
          const isActive = option === filter;
          return (
            <Pressable
              key={option}
              style={[
                styles.chip,
                { backgroundColor: isActive ? colors.primary : colors.muted },
              ]}
              onPress={() => setFilter(option)}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: isActive ? colors.primaryForeground : colors.mutedForeground },
                ]}
              >
                {option}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={[styles.divider, { backgroundColor: colors.border }]} />
    </View>
  );

  if (newsLoading && news.length === 0 && !refreshing) {
    return (
      <View style={[styles.root, { backgroundColor: colors.background }]}>
        {ListHeader}
        <View style={styles.loadingState}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.mutedForeground }]}>
            Fetching latest football news…
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <NewsCard item={item} compact />}
        ListHeaderComponent={ListHeader}
        stickyHeaderIndices={[0]}
        contentContainerStyle={[styles.list, { paddingBottom: bottomPad + 90 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        ListFooterComponent={<AdBanner />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="file-text" size={36} color={colors.muted} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No articles found</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  stickyHeader: {
    paddingHorizontal: 16,
    paddingBottom: 0,
    gap: 10,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: { fontSize: 26, fontFamily: "Inter_700Bold" },
  titleRight: { flexDirection: "row", alignItems: "center", gap: 10 },
  refreshBtn: { padding: 4 },
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  errorText: { fontSize: 12, fontFamily: "Inter_400Regular", flex: 1 },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular" },
  chipsRow: {
    flexDirection: "row",
    gap: 8,
    paddingBottom: 6,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  chipText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  divider: { height: 1 },
  loadingState: { flex: 1, alignItems: "center", justifyContent: "center", gap: 14 },
  loadingText: { fontSize: 14, fontFamily: "Inter_400Regular" },
  list: { paddingHorizontal: 16, paddingTop: 8 },
  empty: { alignItems: "center", justifyContent: "center", gap: 12, paddingTop: 80 },
  emptyText: { fontSize: 15, fontFamily: "Inter_500Medium" },
});
