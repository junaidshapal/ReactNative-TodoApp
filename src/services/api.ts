// src/services/api.ts
import { Platform } from "react-native";

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

type ApiOptions = {
  method?: HttpMethod;
  body?: any;
  token?: string; // JWT if you have one
  headers?: Record<string, string>;
  timeoutMs?: number; // optional
};

// ------- Base URL detection (edit this to match your setup) -------
// Android emulator (Android Studio): use 10.0.2.2 to reach your PC
// iOS simulator: localhost works
// Real device (Expo Go): replace with your PC's LAN IP (e.g., 192.168.x.x)
// 👇 Replace with your actual PC LAN IP
const DEFAULT_BASE_URL = "http://192.168.16.133:4000";


// Optionally override at runtime if you want:
let CURRENT_BASE_URL = DEFAULT_BASE_URL;
export function setBaseUrl(url: string) {
  CURRENT_BASE_URL = url.replace(/\/+$/, ""); // trim trailing slash
}

// -----------------------------------------------------------------

export async function api<T>(path: string, opts: ApiOptions = {}): Promise<T> {
  const {
    method = "GET",
    body,
    token,
    headers = {},
    timeoutMs = 30_000,
  } = opts;

  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);

  const res = await fetch(`${CURRENT_BASE_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal: controller.signal,
  }).catch((e) => {
    clearTimeout(id);
    throw new Error(`Network error: ${e?.message ?? e}`);
  });

  clearTimeout(id);

  let data: any = null;
  const text = await res.text();
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    // non-JSON response
    data = text;
  }

  if (!res.ok) {
    const msg =
      (data && (data.error || data.message)) ||
      `HTTP ${res.status} ${res.statusText}`;
    throw new Error(msg);
  }

  return data as T;
}