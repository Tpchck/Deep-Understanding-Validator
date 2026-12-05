/**
 * Turns errors from the AI SDK / Gemini into a message a visitor can act on.
 */

export interface AiErrorInfo {
  message: string;
  status: number;
}

/** How long one Gemini request may take before we give up (Vercel limit is 30 s). */
export const AI_TIMEOUT_MS = 25_000;

function collect(err: unknown): { status?: number; text: string; name: string } {
  const parts: string[] = [];
  let status: number | undefined;
  let name = "";
  const seen = new Set<unknown>();
  let cur: unknown = err;
  // Walk the error, its lastError (RetryError) and cause chain.
  for (let i = 0; i < 5 && cur && typeof cur === "object" && !seen.has(cur); i++) {
    seen.add(cur);
    const e = cur as { statusCode?: number; status?: number; message?: string; name?: string; lastError?: unknown; cause?: unknown };
    status ??= e.statusCode ?? (typeof e.status === "number" ? e.status : undefined);
    if (e.message) parts.push(e.message);
    if (e.name) name ||= e.name;
    cur = e.lastError ?? e.cause;
  }
  if (typeof err === "string") parts.push(err);
  return { status, text: parts.join(" | "), name };
}

export function describeAiError(err: unknown): AiErrorInfo {
  const { status, text, name } = collect(err);
  const t = text.toLowerCase();

  if (status === 429 || t.includes("quota") || t.includes("resource_exhausted") || t.includes("rate limit")) {
    return {
      status: 429,
      message: "The AI model's free quota is used up for now. Please try again later: the demo runs on Gemini's free tier.",
    };
  }
  if (name === "TimeoutError" || name === "AbortError" || t.includes("timeout") || t.includes("timed out") || t.includes("aborted")) {
    return { status: 504, message: "The AI took too long to respond. Please try again." };
  }
  if (status === 401 || status === 403 || t.includes("api key")) {
    return { status: 503, message: "The AI service is misconfigured right now. Please try again later." };
  }
  if ((status && status >= 500) || t.includes("overloaded") || t.includes("unavailable")) {
    return { status: 503, message: "The AI service is temporarily unavailable. Please try again in a minute." };
  }
  if (t.includes("fetch failed") || t.includes("network") || t.includes("econn")) {
    return { status: 503, message: "The server couldn't reach the AI service. Please try again." };
  }
  return { status: 500, message: "Something went wrong while talking to the AI. Please try again." };
}

/** Message for a failed browser request (no response, or a non-OK one). */
export function describeClientError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err ?? "");
  if (!msg || /failed to fetch|networkerror|load failed|network request failed/i.test(msg)) {
    return "Network error: check your connection and try again.";
  }
  if (/^\s*</.test(msg)) {
    // An HTML error page (e.g. a platform timeout) instead of our text.
    return "The server took too long to respond. Please try again.";
  }
  return msg;
}
