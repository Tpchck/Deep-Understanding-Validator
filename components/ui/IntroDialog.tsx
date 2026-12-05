'use client';

import { useEffect, useRef } from 'react';
import { LIMITS, fmt } from '@/lib/limits';

const STORAGE_KEY = 'duv-intro-seen';
export const OPEN_INTRO_EVENT = 'duv:open-intro';

/** Ask the intro dialog to open (used by the sidebar menu). */
export function openIntro() {
  window.dispatchEvent(new Event(OPEN_INTRO_EVENT));
}

/** What DUV is, the three steps, limits and privacy. Opens on the first visit. */
export default function IntroDialog() {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const open = () => { if (!dialog.open) dialog.showModal(); };
    try {
      if (!localStorage.getItem(STORAGE_KEY)) open();
    } catch {
      // localStorage unavailable (private mode): skip the automatic intro
    }
    window.addEventListener(OPEN_INTRO_EVENT, open);
    return () => window.removeEventListener(OPEN_INTRO_EVENT, open);
  }, []);

  const close = () => {
    try { localStorage.setItem(STORAGE_KEY, '1'); } catch { /* ignore */ }
    ref.current?.close();
  };

  return (
    <dialog
      ref={ref}
      onClose={close}
      aria-labelledby="intro-title"
      className="backdrop:bg-black/70 backdrop:backdrop-blur-sm bg-neutral-950 text-neutral-200 border border-neutral-800 rounded-2xl p-0 w-[min(92vw,34rem)] max-h-[90dvh] overflow-hidden shadow-2xl shadow-purple-950/40"
    >
      <div className="p-5 sm:p-8 space-y-4 sm:space-y-5 overflow-y-auto max-h-[90dvh]">
        <div>
          <h2 id="intro-title" className="text-xl font-bold text-white">How DUV works</h2>
          <p className="text-sm text-neutral-400 mt-1">
            Deep Understanding Validator checks whether you understand a piece of code, not whether you can write it.
          </p>
        </div>

        <ol className="space-y-3 text-sm">
          <li className="flex gap-3"><span className="text-purple-400 font-bold">1</span><span><b className="text-white">Paste code</b> in any language, or pick one of the examples.</span></li>
          <li className="flex gap-3"><span className="text-purple-400 font-bold">2</span><span><b className="text-white">Answer the AI&apos;s question</b> about how the code behaves. A partial answer gets up to {LIMITS.maxFollowUps} follow-up questions.</span></li>
          <li className="flex gap-3"><span className="text-purple-400 font-bold">3</span><span><b className="text-white">Get a verdict:</b> a 0–100 score for each answer, the gaps it found and an overall result.</span></li>
        </ol>

        <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4 text-sm space-y-1.5">
          <p className="font-semibold text-white">Limits</p>
          <p>Guests: {LIMITS.guestSessionsPerDay} sessions a day. Accounts: {LIMITS.userSessionsPerDay} a day. The whole demo: {LIMITS.appSessionsPerDay} a day (it runs on Gemini&apos;s free tier). Limits reset at 00:00 UTC.</p>
          <p>Code up to {fmt(LIMITS.maxCodeChars)} characters, answers up to {fmt(LIMITS.maxAnswerChars)}.</p>
          <p className="text-neutral-400">Grading is done by an AI model and can be wrong.</p>
        </div>

        <div className="rounded-xl border border-amber-700/40 bg-amber-950/20 p-4 text-sm text-amber-200">
          <p className="font-semibold">Privacy</p>
          <p>Your code and answers are sent to Google Gemini and saved in your history. Don&apos;t paste passwords, API keys or code you&apos;re not allowed to share.</p>
        </div>

        <button
          onClick={close}
          autoFocus
          className="w-full py-3 rounded-lg bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 text-white font-semibold"
        >
          Got it
        </button>
      </div>
    </dialog>
  );
}
