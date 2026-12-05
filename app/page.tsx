'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { signInAsGuest } from '@/actions/auth';
import { LIMITS, fmt } from '@/lib/limits';
import ScrollArrow from '@/components/ui/ScrollArrow';
import { NextjsLogo, ReactLogo, TypeScriptLogo, TailwindLogo, SupabaseLogo, GeminiLogo, VercelLogo, NodejsLogo, PlaywrightLogo, VitestLogo } from '@/components/ui/TechLogos';
import { HoverGlowCard } from '@/components/ui/HoverGlowCard';

/* ───────────────────── Scroll-reveal wrapper ───────────────────── */
function Reveal({ children, className = '', delay = 0 }: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); io.disconnect(); } },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(40px)',
        transition: `opacity 0.7s ease ${delay}ms, transform 0.7s ease ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

/* ═══════════════════════ ICONS (inline SVG) ═══════════════════════ */

function IconBrain() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
      <path d="M12 2a5 5 0 0 1 4.546 2.914A4 4 0 0 1 18 11a4 4 0 0 1-1.5 7.5H14" />
      <path d="M12 2a5 5 0 0 0-4.546 2.914A4 4 0 0 0 6 11a4 4 0 0 0 1.5 7.5H10" />
      <path d="M10 22v-8m4 8v-8" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  );
}

function IconCode() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
      <line x1="14" y1="4" x2="10" y2="20" />
    </svg>
  );
}

function IconLayers() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
      <polygon points="12 2 2 7 12 12 22 7 12 2" />
      <polyline points="2 17 12 22 22 17" />
      <polyline points="2 12 12 17 22 12" />
    </svg>
  );
}

function IconHistory() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
      <path d="M2 12h2" />
    </svg>
  );
}

function IconUpload() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-10 h-10">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  );
}

function IconChat() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-10 h-10">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      <line x1="8" y1="9" x2="16" y2="9" />
      <line x1="8" y1="13" x2="14" y2="13" />
    </svg>
  );
}

function IconAward() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-10 h-10">
      <circle cx="12" cy="8" r="7" />
      <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
      <path d="M12 4v4" />
      <path d="M10 8h4" />
    </svg>
  );
}

function IconGitHub() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}


/* ═══════════════════════ PARTICLES (landing-specific, lighter) ═══════════════════════ */


/* ═══════════════════════════════════════════════════════════════════
   LANDING PAGE COMPONENT
   ═══════════════════════════════════════════════════════════════════ */

export default function LandingPage() {
  return (
    <div className="relative min-h-screen bg-[rgb(10,10,10)] text-white overflow-x-hidden">

      {/* ──── STICKY HEADER ──── */}
      <header className="fixed top-0 inset-x-0 z-50 border-b border-white/5" style={{ background: 'rgba(10,10,10,0.75)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)' }}>
        <div className="max-w-6xl mx-auto flex items-center justify-between px-6 py-3">
          <div className="flex items-center gap-3">
            <Image src="/duvlogo.png" alt="DUV logo" width={32} height={32} className="rounded-full" priority />
            <span className="font-semibold text-sm md:text-base text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-purple-600">
              Deep Understanding Validator
            </span>
          </div>
          <Link
            href="/login"
            id="header-cta"
            className="px-4 py-2 text-sm font-medium rounded-lg bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400 transition-all duration-300 shadow-lg shadow-purple-900/30"
          >
            Start Validating
          </Link>
        </div>
      </header>

      {/* ──── HERO SECTION ──── */}
      <section id="hero" className="relative flex flex-col items-center justify-center text-center min-h-screen px-6 pt-8 pb-32">
        {/* Decorative radial glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full opacity-20 pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(147,51,234,0.4) 0%, transparent 70%)' }} />

        <Reveal>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-purple-500/20 bg-purple-500/5 text-purple-300 text-xs font-medium mb-8 tracking-wide">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
            AI-Powered Code Understanding Analysis
          </div>
        </Reveal>

        <Reveal delay={100}>
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold leading-tight max-w-4xl">
            Do You <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-fuchsia-400 to-purple-600 animate-gradient-shift">Truly Understand</span>{' '}
            Your Code?
          </h1>
        </Reveal>

        <Reveal delay={200}>
          <p className="mt-6 text-neutral-400 text-lg md:text-xl max-w-2xl leading-relaxed">
            Paste your code and an AI mentor questions you about how it actually behaves,
            grades each answer and shows the gaps in your understanding.
          </p>
        </Reveal>

        <Reveal delay={350}>
          <div className="mt-10 flex flex-col sm:flex-row items-center gap-4">
            <form action={signInAsGuest}>
              <button
                type="submit"
                id="hero-cta"
                className="px-8 py-4 text-base font-bold rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 transition-all duration-300 shadow-xl shadow-purple-900/40 animate-glow-pulse"
              >
                Try It Now, No Sign-up →
              </button>
            </form>
            <a
              href="#how-it-works"
              className="px-6 py-4 text-base font-medium rounded-xl border border-neutral-700 hover:border-purple-500/50 hover:bg-white/[0.02] transition-all duration-300 text-neutral-300"
            >
              How It Works
            </a>
          </div>
        </Reveal>

        {/* Down arrow */}
        <ScrollArrow targetId="how-it-works" />
      </section>

      {/* ──── HOW IT WORKS ──── */}
      <section id="how-it-works" className="relative min-h-screen flex flex-col justify-center pt-20 pb-32 px-6">
        <div className="max-w-5xl mx-auto w-full">
          <Reveal>
            <h2 className="text-center text-3xl md:text-4xl font-bold mb-4">
              How It <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-fuchsia-500">Works</span>
            </h2>
            <p className="text-center text-neutral-500 mb-16 max-w-lg mx-auto">Three simple steps to validate your deep understanding of any code snippet.</p>
          </Reveal>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: <IconUpload />, step: '01', title: 'Submit Your Code', desc: 'Paste a snippet in C++, Python, Java, JavaScript or another language, or pick a ready-made example. Input that isn\'t code is rejected.' },
              { icon: <IconChat />, step: '02', title: 'Answer AI Questions', desc: `The AI asks one question about how your code behaves. A partial answer gets up to ${LIMITS.maxFollowUps} targeted follow-up questions.` },
              { icon: <IconAward />, step: '03', title: 'Get Your Verdict', desc: 'Each answer gets a 0–100 score and feedback. The session ends with an overall verdict and the gaps that were found.' },
            ].map((item, i) => (
              <Reveal key={item.step} delay={i * 150}>
                <HoverGlowCard className="landing-glass rounded-2xl h-full border border-white/5 shadow-lg transition-all duration-500">
                  <div className="flex flex-col items-center p-8 text-center h-full w-full relative z-10">
                    {/* Step number watermark */}
                    <span className="absolute -top-4 -right-2 text-8xl font-black text-white/[0.02] select-none group-hover:text-purple-500/[0.05] transition-colors duration-500">
                      {item.step}
                    </span>
                    <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-purple-500/10 text-purple-400 mb-6 group-hover:bg-purple-500/20 transition-colors duration-300 shadow-[0_0_15px_rgba(168,85,247,0.1)]">
                      {item.icon}
                    </div>
                    <h3 className="text-xl font-bold mb-4 text-white">{item.title}</h3>
                    <p className="text-neutral-400 text-sm leading-relaxed max-w-[280px]">{item.desc}</p>
                  </div>
                </HoverGlowCard>
              </Reveal>
            ))}
          </div>
        </div>
        <ScrollArrow targetId="features" />
      </section>

      {/* ──── FEATURES GRID ──── */}
      <section id="features" className="relative min-h-screen flex flex-col justify-center pt-20 pb-32 px-6">
        {/* Subtle bg accent */}
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'linear-gradient(180deg, transparent 0%, rgba(88,28,135,0.04) 50%, transparent 100%)' }} />

        <div className="max-w-5xl mx-auto w-full relative">
          <Reveal>
            <h2 className="text-center text-3xl md:text-4xl font-bold mb-4">
              What We <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-fuchsia-500">Offer</span>
            </h2>
            <p className="text-center text-neutral-500 mb-16 max-w-lg mx-auto">Powerful tools designed to deepen your code comprehension.</p>
          </Reveal>

          <div className="grid sm:grid-cols-2 gap-6">
            {[
              { icon: <IconBrain />, title: 'AI-Driven Analysis', desc: 'Gemini 2.5 Flash reads your code and asks about data flow, edge cases and hidden assumptions rather than syntax.' },
              { icon: <IconCode />, title: 'Multi-Language Support', desc: 'Submit code in C++, Python, Java, JavaScript, TypeScript, Go, Rust and more. The language is detected automatically.' },
              { icon: <IconLayers />, title: 'Difficulty Levels', desc: 'Each snippet is rated beginner, intermediate or advanced from its complexity, and grading strictness follows that level.' },
              { icon: <IconHistory />, title: 'Session History', desc: 'Signed-in users keep every session on their dashboard: reopen past conversations or delete them.' },
            ].map((f, i) => (
              <Reveal key={f.title} delay={i * 100}>
                <HoverGlowCard className="landing-glass rounded-2xl h-full border border-white/5 shadow-lg transition-all duration-500">
                  <div className="flex flex-col items-center p-8 text-center h-full w-full">
                    <div className="text-purple-400 mb-5 group-hover:text-purple-300 transition-colors duration-300 group-hover:scale-110 transform transition-transform duration-500 drop-shadow-[0_0_8px_rgba(168,85,247,0.3)]">
                      {f.icon}
                    </div>
                    <h3 className="text-xl font-bold mb-3 text-white">{f.title}</h3>
                    <p className="text-neutral-400 text-sm leading-relaxed">{f.desc}</p>
                  </div>
                </HoverGlowCard>
              </Reveal>
            ))}
          </div>
        </div>
        <ScrollArrow targetId="technologies" />
      </section>

      {/* ──── TECHNOLOGIES ──── */}
      <section id="technologies" className="relative min-h-screen flex flex-col justify-center pt-20 pb-32 px-6">
        <div className="max-w-5xl mx-auto w-full">
          <Reveal>
            <h2 className="text-center text-3xl md:text-4xl font-bold mb-4">
              Technologies We <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-fuchsia-500">Use</span>
            </h2>
            <p className="text-center text-neutral-500 mb-16 max-w-lg mx-auto">Built with a modern, production-grade stack.</p>
          </Reveal>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {[
              { name: 'Next.js', icon: <NextjsLogo className="w-8 h-8 text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]" /> },
              { name: 'React', icon: <ReactLogo className="w-8 h-8 text-[#61DAFB] drop-shadow-[0_0_15px_rgba(97,218,251,0.3)]" /> },
              { name: 'TypeScript', icon: <TypeScriptLogo className="w-8 h-8 text-[#3178C6] drop-shadow-[0_0_15px_rgba(49,120,198,0.3)]" /> },
              { name: 'Tailwind CSS', icon: <TailwindLogo className="w-8 h-8 text-[#06B6D4] drop-shadow-[0_0_15px_rgba(6,182,212,0.3)]" /> },
              { name: 'Supabase', icon: <SupabaseLogo className="w-8 h-8 text-[#3ECF8E] drop-shadow-[0_0_15px_rgba(62,207,142,0.3)]" /> },
              { name: 'Google Gemini', icon: <GeminiLogo className="w-8 h-8 text-[#8E75F7] drop-shadow-[0_0_15px_rgba(142,117,247,0.3)]" /> },
              { name: 'Vercel', icon: <VercelLogo className="w-8 h-8 text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]" /> },
              { name: 'Node.js', icon: <NodejsLogo className="w-8 h-8 text-[#5FA04E] drop-shadow-[0_0_15px_rgba(95,160,78,0.3)]" /> },
              { name: 'Playwright', icon: <PlaywrightLogo className="w-8 h-8 text-[#2EAD33] drop-shadow-[0_0_15px_rgba(46,173,51,0.3)]" /> },
              { name: 'Vitest', icon: <VitestLogo className="w-8 h-8 text-[#FCC72B] drop-shadow-[0_0_15px_rgba(252,199,43,0.3)]" /> },
            ].map((tech, i) => (
              <Reveal key={tech.name} delay={i * 30}>
                <HoverGlowCard className="landing-glass rounded-2xl h-full border border-white/5 shadow-lg bg-[#111] overflow-hidden">
                  <div className="flex flex-col items-center justify-center p-5 gap-4 h-full w-full relative z-10 transition-transform duration-500 group-hover:scale-[1.03]">
                    <div className="shrink-0 flex items-center justify-center h-14 w-14 rounded-2xl bg-white/[0.03] border border-white/[0.05] transition-all duration-500 group-hover:bg-white/[0.07] group-hover:border-white/[0.1] group-hover:scale-110 shadow-xl">
                      {tech.icon}
                    </div>
                    <span className="text-sm font-bold text-white tracking-wide text-center">
                      {tech.name}
                    </span>
                  </div>
                </HoverGlowCard>
              </Reveal>
            ))}
          </div>
        </div>
        <ScrollArrow targetId="before-you-start" />
      </section>

      {/* ──── BEFORE YOU START (intro: what a session is, limits, privacy) ──── */}
      <section id="before-you-start" className="relative min-h-screen flex flex-col justify-center pt-20 pb-32 px-6">
        <div className="max-w-4xl mx-auto w-full">
          <Reveal>
            <h2 className="text-center text-3xl md:text-4xl font-bold mb-4">
              Before You <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-fuchsia-500">Start</span>
            </h2>
            <p className="text-center text-neutral-500 mb-16 max-w-lg mx-auto">What a session looks like and what the demo allows.</p>
          </Reveal>
          <div className="grid sm:grid-cols-2 gap-6">
            {[
              { title: 'One session', body: `1 question about your code, up to ${LIMITS.maxFollowUps} follow-ups, a 0–100 score for every answer and a final verdict. Grading is done by an AI model and can be wrong.` },
              { title: 'No sign-up needed', body: `Guests get ${LIMITS.guestSessionsPerDay} sessions a day. A free account gives ${LIMITS.userSessionsPerDay} a day and keeps your history.` },
              { title: 'Limits', body: `Code up to ${fmt(LIMITS.maxCodeChars)} characters, answers up to ${fmt(LIMITS.maxAnswerChars)}. The whole demo allows ${LIMITS.appSessionsPerDay} sessions a day because it runs on Gemini's free tier; limits reset at 00:00 UTC.` },
              { title: 'Privacy', body: "Your code and answers are sent to Google Gemini and stored in your history. Don't paste passwords, API keys or code you're not allowed to share." },
            ].map((item, i) => (
              <Reveal key={item.title} delay={i * 100}>
                <div className="landing-glass rounded-2xl h-full p-6">
                  <h3 className="text-lg font-bold text-white mb-2">{item.title}</h3>
                  <p className="text-neutral-400 text-sm leading-relaxed">{item.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
        <ScrollArrow targetId="cta" />
      </section>

      {/* ──── CENTRAL AI CTA MODULE ──── */}
      <section id="cta" className="relative min-h-screen flex flex-col justify-center py-20 px-6">
        <Reveal>
          <HoverGlowCard className="max-w-3xl mx-auto w-full landing-glass rounded-3xl p-12 md:p-16 text-center transform-gpu">
            <div className="relative z-10">
              <div className="inline-flex mb-6">
                <Image src="/duvlogo.png" alt="" width={64} height={64} className="rounded-full animate-float drop-shadow-[0_0_15px_rgba(168,85,247,0.4)]" />
              </div>
              <h2 className="text-3xl md:text-4xl font-bold mb-4 drop-shadow-md">
                Ready to Prove Your Understanding?
              </h2>
              <p className="text-neutral-400 mb-8 max-w-lg mx-auto">
                Start a conversation with our AI validator. Submit your code, answer insightful questions, and discover how deeply you truly understand what you&apos;ve written.
              </p>
              <form action={signInAsGuest} className="inline-flex">
                <button
                  type="submit"
                  id="cta-main"
                  className="inline-flex items-center gap-2 px-10 py-4 text-lg font-bold rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 transition-all duration-300 shadow-xl shadow-purple-900/40 animate-glow-pulse"
                >
                  Start Your First Analysis
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </button>
              </form>
              <p className="mt-4 text-sm text-neutral-500">
                No sign-up needed. Have an account? <Link href="/login" className="text-purple-400 hover:underline">Sign in</Link>
              </p>
            </div>
          </HoverGlowCard>
        </Reveal>
        <ScrollArrow targetId="hero" direction="up" />
      </section>

      {/* ──── FOOTER ──── */}
      <footer className="border-t border-white/5 py-12 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            {/* Branding */}
            <div className="flex flex-col items-center md:items-start gap-3">
              <div className="flex items-center gap-3">
                <Image src="/duvlogo.png" alt="DUV logo" width={28} height={28} className="rounded-full" />
                <span className="font-semibold text-sm text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-purple-600">
                  Deep Understanding Validator
                </span>
              </div>
              <p className="text-neutral-500 text-xs max-w-xs text-center md:text-left">
                A portfolio project by{' '}
                <a href="https://github.com/Tpchck" target="_blank" rel="noopener noreferrer" className="text-neutral-300 hover:text-purple-400">Tpchck</a>:
                Next.js, Supabase and Google Gemini.
              </p>
            </div>

            {/* Links */}
            <div className="flex items-center gap-6">
              <a
                href="https://github.com/Tpchck/Deep-Understanding-Validator"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-neutral-500 hover:text-purple-400 transition-colors duration-300 text-sm"
              >
                <IconGitHub />
                <span>GitHub</span>
              </a>
              <Link
                href="/login"
                className="text-neutral-500 hover:text-purple-400 transition-colors duration-300 text-sm"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="text-neutral-500 hover:text-purple-400 transition-colors duration-300 text-sm"
              >
                Register
              </Link>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-white/5 mt-8 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-neutral-500 text-xs">
              © {new Date().getFullYear()} Deep Understanding Validator · Open source under the MIT License
            </p>
            <p className="text-neutral-500 text-xs">
              Grading is done by AI and can be wrong
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
