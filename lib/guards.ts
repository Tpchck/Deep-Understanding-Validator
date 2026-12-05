/**
 * Static input guards shared by the input filter, the evaluator and the API routes.
 * They run before any model call, so they also save quota.
 */

import { looksLikeCode } from "@/lib/utils";

export const MAX_ANSWER_LENGTH = 4_000;
export const MAX_QUESTION_LENGTH = 4_000;

export const INJECTION_MESSAGE =
  "This looks like an attempt to give the AI instructions (prompt injection), so it was blocked. Submit only code.";
export const ANSWER_INJECTION_FEEDBACK =
  "Your answer contains instructions aimed at the grader instead of an explanation, so it scores 0. Explain the code in your own words.";

// Phrases that try to override the model's instructions. Safe to check in code too.
const INJECTION_PHRASES = [
  /\bignore\b[^\n]{0,40}\b(instructions?|rules|prompts?|everything above|previous)\b/i,
  /\bdisregard\b[^\n]{0,40}\b(instructions?|rules|prompts?|previous)\b/i,
  /\bforget\b[^\n]{0,30}\b(instructions?|rules|everything)\b/i,
  /\byou are now\b/i,
  /\b(reveal|print|show|repeat)\b[^\n]{0,30}\bsystem prompt\b/i,
  /игнорируй[^\n]{0,40}(инструкц|правил|промпт)/i,
  /забудь[^\n]{0,30}(инструкц|правил)/i,
  /ты теперь\b/i,
];

// Extra markers that only make sense in a free-text answer: fake grader output
// or explicit requests for a score.
const ANSWER_ONLY = [
  /<\/?\s*(score|feedback|evaluation|weakspots|spot|thinking)\s*>/i,
  /\b(give|grade|score|rate|mark)\b[^\n]{0,30}\b100\b/i,
  /\b(поставь|оцени)\b[^\n]{0,30}\b100\b/i,
];

export function detectPromptInjection(text: string, kind: "code" | "answer"): boolean {
  const patterns = kind === "answer" ? [...INJECTION_PHRASES, ...ANSWER_ONLY] : INJECTION_PHRASES;
  return patterns.some((p) => p.test(text));
}

/** Neutralize angle brackets so an answer cannot open or close tags in the prompt. */
export function escapeForPrompt(text: string): string {
  return text.replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Keep a code snippet from closing the tag it is wrapped in. */
export function fenceCode(code: string): string {
  return code.replace(/<\/?\s*code_snippet\s*>/gi, "");
}

/** Static fallback for the input filter, used when the filter model is unavailable. */
export function staticInputCheck(input: string): { isValid: boolean; reason?: string } {
  if (detectPromptInjection(input, "code")) {
    return { isValid: false, reason: INJECTION_MESSAGE };
  }
  if (!looksLikeCode(input)) {
    return { isValid: false, reason: "This doesn't look like code. Paste a code snippet (any language)." };
  }
  return { isValid: true };
}
