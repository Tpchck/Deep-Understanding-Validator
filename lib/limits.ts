/**
 * Limits shown to visitors. The daily numbers are enforced in Supabase
 * (supabase/migrations/003_usage_limits.sql, function duv_limits) and must
 * be kept in step with it; the length limits are enforced in lib/utils.ts
 * and lib/guards.ts.
 */
export const LIMITS = {
  guestSessionsPerDay: 3,
  userSessionsPerDay: 10,
  appSessionsPerDay: 25,
  maxCodeChars: 10_000,
  maxAnswerChars: 4_000,
  maxFollowUps: 3,
} as const;

export const fmt = (n: number) => n.toLocaleString("en-US");
