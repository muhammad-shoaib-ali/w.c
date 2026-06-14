import { Platform } from "react-native";

/**
 * Returns the full absolute URL for an API path.
 *
 * - Web (browser): relative paths work fine, returns path as-is.
 * - Native (Expo Go / APK): EXPO_PUBLIC_API_URL must be set at build time,
 *   e.g. https://your-api.railway.app
 *
 * Example usage:
 *   fetch(apiUrl("/api/matches"))
 */
const RAW_BASE = (process.env.EXPO_PUBLIC_API_URL ?? "").replace(/\/+$/, "");

export function apiUrl(path: string): string {
  if (RAW_BASE === "" && Platform.OS !== "web") {
    console.warn(
      "[api] EXPO_PUBLIC_API_URL is not set. API calls will fail on native.",
      "Set it in .env or EAS build profile."
    );
  }
  return RAW_BASE + path;
}
