import { Platform } from "react-native";

const RAW_BASE = (process.env.EXPO_PUBLIC_API_URL ?? "").replace(/\/+$/, "");

// Appwrite Cloud configuration (set via EXPO_PUBLIC_APPWRITE_* env vars or use defaults)
const APPWRITE_ENDPOINT =
  (process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT ?? "https://fra.cloud.appwrite.io").replace(/\/+$/, "");
const APPWRITE_PROJECT = process.env.EXPO_PUBLIC_APPWRITE_PROJECT ?? "worldcup-api-2026";
const APPWRITE_FUNCTION = process.env.EXPO_PUBLIC_APPWRITE_FUNCTION ?? "worldcup-api-fn";

// Use Appwrite execution API when no direct API URL is provided
const USE_APPWRITE = RAW_BASE === "" && Platform.OS !== "web";

export function apiUrl(path: string): string {
  if (!USE_APPWRITE && RAW_BASE === "" && Platform.OS !== "web") {
    console.warn("[api] EXPO_PUBLIC_API_URL is not set. Using Appwrite execution API.");
  }
  return RAW_BASE + path;
}

/**
 * Fetches data from the API.
 * On native: routes through Appwrite Functions execution API automatically.
 * On web or when EXPO_PUBLIC_API_URL is set: uses direct fetch.
 */
export async function apiFetch(path: string, init?: RequestInit): Promise<Response> {
  if (!USE_APPWRITE) {
    return fetch(apiUrl(path), init);
  }

  // Route through Appwrite Functions execution API
  const execResponse = await fetch(
    `${APPWRITE_ENDPOINT}/v1/execution/${APPWRITE_FUNCTION}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-appwrite-project": APPWRITE_PROJECT,
      },
      body: JSON.stringify({
        path,
        method: (init?.method ?? "GET").toUpperCase(),
        body: init?.body != null ? String(init.body) : "",
        headers: { "Content-Type": "application/json" },
        async: false,
      }),
    }
  );

  const exec = (await execResponse.json()) as {
    responseStatusCode?: number;
    responseBody?: string;
    status?: string;
  };

  const statusCode = exec.responseStatusCode ?? 500;
  const body = exec.responseBody ?? "";

  return new Response(body, {
    status: statusCode,
    headers: new Headers({ "Content-Type": "application/json" }),
  });
}
