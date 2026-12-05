/**
 * Daily session limits and per-session AI call caps.
 *
 * The counters and the limit values live in Supabase (see
 * supabase/migrations/003_usage_limits.sql). Every check fails closed:
 * if the database cannot answer, no AI call is made.
 */

import type { SupabaseClient } from "@supabase/supabase-js";

export type LimitResult = { ok: true } | { ok: false; message: string; status: number };

export interface UsageToday {
  used: number;
  limit: number;
  globalUsed: number;
  globalLimit: number;
  isGuest: boolean;
}

const isTempStoreMode = () => process.env.STORAGE_MODE === "temp";

export const LIMIT_MESSAGES = {
  guestLimit: "You've used today's guest sessions. Create a free account for more, or come back tomorrow (limits reset at 00:00 UTC).",
  userLimit: "You've used all your sessions for today. Limits reset at 00:00 UTC.",
  globalLimit: "The demo has reached today's shared limit of AI sessions (it runs on Gemini's free tier). Please come back tomorrow: limits reset at 00:00 UTC.",
  sessionLimit: "This session has reached its maximum number of AI requests. Start a new session to continue.",
  expired: "Your sign-in has expired. Please sign in again.",
  unavailable: "Usage limits can't be checked right now, so AI requests are paused. Please try again in a few minutes.",
} as const;

export async function claimSessionSlot(supabase: SupabaseClient, sessionId: string, isGuest: boolean): Promise<LimitResult> {
  if (isTempStoreMode()) return { ok: true };
  const { data, error } = await supabase.rpc("claim_session_slot", { p_session: sessionId });
  if (error) {
    console.error("[usage] claim_session_slot failed:", error.message);
    return { ok: false, message: LIMIT_MESSAGES.unavailable, status: 503 };
  }
  switch (data) {
    case "ok": return { ok: true };
    case "user_limit": return { ok: false, message: isGuest ? LIMIT_MESSAGES.guestLimit : LIMIT_MESSAGES.userLimit, status: 429 };
    case "global_limit": return { ok: false, message: LIMIT_MESSAGES.globalLimit, status: 429 };
    case "unauthenticated": return { ok: false, message: LIMIT_MESSAGES.expired, status: 401 };
    default: return { ok: false, message: LIMIT_MESSAGES.unavailable, status: 503 };
  }
}

export async function claimAiCall(supabase: SupabaseClient, sessionId: unknown): Promise<LimitResult> {
  if (isTempStoreMode()) return { ok: true };
  if (typeof sessionId !== "string" || !/^[0-9a-f-]{36}$/i.test(sessionId)) {
    return { ok: false, message: LIMIT_MESSAGES.sessionLimit, status: 400 };
  }
  const { data, error } = await supabase.rpc("claim_ai_call", { p_session: sessionId });
  if (error) {
    console.error("[usage] claim_ai_call failed:", error.message);
    return { ok: false, message: LIMIT_MESSAGES.unavailable, status: 503 };
  }
  switch (data) {
    case "ok": return { ok: true };
    case "session_limit": return { ok: false, message: LIMIT_MESSAGES.sessionLimit, status: 429 };
    case "unauthenticated": return { ok: false, message: LIMIT_MESSAGES.expired, status: 401 };
    default: return { ok: false, message: "This session doesn't exist or belongs to another account.", status: 404 };
  }
}

export async function getUsageToday(supabase: SupabaseClient): Promise<UsageToday | null> {
  if (isTempStoreMode()) return null;
  const { data, error } = await supabase.rpc("get_usage_today");
  if (error || !data || data.error) return null;
  return {
    used: data.used,
    limit: data.limit,
    globalUsed: data.global_used,
    globalLimit: data.global_limit,
    isGuest: data.is_guest,
  };
}
