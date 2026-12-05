import { POSTKIT_FREE_MONTHLY, POSTKIT_STORAGE_KEY } from "./types";

type UsageRecord = { month: string; count: number };

function monthKey(): string {
  const d = new Date();
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

function read(): UsageRecord {
  try {
    const raw = localStorage.getItem(POSTKIT_STORAGE_KEY);
    if (!raw) return { month: monthKey(), count: 0 };
    const p = JSON.parse(raw) as UsageRecord;
    if (p.month !== monthKey()) return { month: monthKey(), count: 0 };
    return p;
  } catch {
    return { month: monthKey(), count: 0 };
  }
}

export function getPostKitUsage() {
  const { count } = read();
  const limit = POSTKIT_FREE_MONTHLY;
  return { used: count, limit, remaining: Math.max(0, limit - count) };
}

export function canUsePostKitFree() {
  return getPostKitUsage().remaining > 0;
}

export function recordPostKitGeneration() {
  const { count } = read();
  localStorage.setItem(POSTKIT_STORAGE_KEY, JSON.stringify({ month: monthKey(), count: count + 1 }));
}