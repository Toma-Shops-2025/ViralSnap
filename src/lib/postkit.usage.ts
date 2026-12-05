import { POSTKIT_FREE_MONTHLY, POSTKIT_STORAGE_KEY } from "@/lib/postkit.types";

type UsageRecord = {
  month: string;
  count: number;
};

function currentMonthKey(): string {
  const d = new Date();
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

function read(): UsageRecord {
  if (typeof localStorage === "undefined") {
    return { month: currentMonthKey(), count: 0 };
  }
  try {
    const raw = localStorage.getItem(POSTKIT_STORAGE_KEY);
    if (!raw) return { month: currentMonthKey(), count: 0 };
    const parsed = JSON.parse(raw) as UsageRecord;
    if (parsed.month !== currentMonthKey()) {
      return { month: currentMonthKey(), count: 0 };
    }
    return parsed;
  } catch {
    return { month: currentMonthKey(), count: 0 };
  }
}

function write(record: UsageRecord) {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(POSTKIT_STORAGE_KEY, JSON.stringify(record));
}

export function getPostKitUsage(): { used: number; limit: number; remaining: number } {
  const { count } = read();
  const limit = POSTKIT_FREE_MONTHLY;
  return { used: count, limit, remaining: Math.max(0, limit - count) };
}

export function canUsePostKitFree(): boolean {
  return getPostKitUsage().remaining > 0;
}

export function recordPostKitGeneration(): void {
  const month = currentMonthKey();
  const { count } = read();
  write({ month, count: count + 1 });
}