import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from "@expo-google-fonts/inter";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { Platform } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { Feather } from "@expo/vector-icons";

import { ErrorBoundary } from "@/components/ErrorBoundary";
import { AppProvider } from "@/context/AppContext";
import { useInterstitialAd } from "@/hooks/useInterstitialAd";

SplashScreen.preventAutoHideAsync();

function RootLayoutNav() {
  // Preload interstitial ad as early as possible so it's ready when user opens a match
  useInterstitialAd();

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "#0A0E17" } }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="match/[id]" options={{ headerShown: false, animation: "slide_from_right" }} />
      <Stack.Screen name="article/[id]" options={{ headerShown: false, animation: "slide_from_right" }} />
      <Stack.Screen name="teams/index" options={{ headerShown: false, animation: "slide_from_right" }} />
      <Stack.Screen name="teams/[id]" options={{ headerShown: false, animation: "slide_from_right" }} />
      <Stack.Screen name="players/index" options={{ headerShown: false, animation: "slide_from_right" }} />
      <Stack.Screen name="players/[id]" options={{ headerShown: false, animation: "slide_from_right" }} />
      <Stack.Screen name="watch" options={{ headerShown: false, animation: "slide_from_right" }} />
      <Stack.Screen name="notifications" options={{ headerShown: false, animation: "slide_from_right" }} />
      <Stack.Screen name="history" options={{ headerShown: false, animation: "slide_from_right" }} />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    ...Feather.font,
  });

  useEffect(() => {
    if (Platform.OS !== 'web') {
      try {
        const { default: mobileAds } = require('react-native-google-mobile-ads');
        mobileAds().initialize().catch(() => {});
      } catch {}
    }
  }, []);

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <AppProvider>
          <GestureHandlerRootView style={{ flex: 1 }}>
            <RootLayoutNav />
          </GestureHandlerRootView>
        </AppProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
