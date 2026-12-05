'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import Link from 'next/link';
import { useCompletion } from '@ai-sdk/react';
import { evaluateAnswer } from '@/actions/evaluate-answer';
import { saveTurns } from '@/actions/save-turns';
import type { QuizTurn } from '@/types';
import CodeBlock from '@/components/ui/CodeBlock';
import ConversationTurn from '@/components/ui/ConversationTurn';
import DifficultyBadge from '@/components/ui/DifficultyBadge';
import FinalVerdict from '@/components/ui/FinalVerdict';
import LoadingLogo from '@/components/ui/LoadingLogo';
import WordReveal from '@/components/ui/WordReveal';
import { describeClientError } from '@/lib/ai-errors';
import Editor from "react-simple-code-editor";
import Prism from "prismjs";
import 'prismjs/components/prism-clike';
import 'prismjs/components/prism-javascript';
import 'prismjs/themes/prism-tomorrow.css';

export interface Props {
  sessionId: string;
  question: string;
  codeSnippet: string;
  language: string;
  initialTurns: QuizTurn[];
  initialFinished: boolean;
  initialFollowUp: string | null;
  initialDifficulty?: string;
}

const MAX_FOLLOWUPS = 3;
const MIN_SCORE_FOR_FOLLOWUP = 20;

export default function QuizInterface({ sessionId, question, codeSnippet, language, initialTurns, initialFinished, initialFollowUp, initialDifficulty }: Props) {
  const [turns, setTurns] = useState<QuizTurn[]>(initialTurns);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [followUpQuestion, setFollowUpQuestion] = useState<string | null>(initialFollowUp);
  const [finished, setFinished] = useState(initialFinished);
  const [activeQuestionState, setActiveQuestionState] = useState(question);
  const [isRejected, setIsRejected] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [aiError, setAiError] = useState<{ message: string; retry?: () => void } | null>(null);
  const lastFollowUpPayload = useRef<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const { complete: completeInitial, completion: initialCompletion, isLoading: generatingInitial } = useCompletion({
    api: '/api/generate-question',
    id: 'initial_question',
    streamProtocol: 'text',
    body: { sessionId }, // Pass sessionId so server saves the question to DB
    onFinish: async (_prompt, result) => {
      if (result.startsWith("REJECTED:")) {
        setIsRejected(true);
      } else {
        setActiveQuestionState(result);
        // Question is persisted server-side by the route
      }
    },
    onError: (err) => {
      setAiError({
        message: describeClientError(err),
        retry: () => { setAiError(null); completeInitial(codeSnippet); },
      });
    },
  });

  const hasRequestedInitial = useRef(false);

  useEffect(() => {
    if (!question && !activeQuestionState && !hasRequestedInitial.current && !isRejected) {
      hasRequestedInitial.current = true;
      completeInitial(codeSnippet);
    }
  }, [question, activeQuestionState, isRejected, codeSnippet, completeInitial]);

  const turnsRef = useRef(turns);
  useEffect(() => { turnsRef.current = turns; }, [turns]);

  const { complete, completion, isLoading: generatingFollowUp, setCompletion } = useCompletion({
    api: '/api/followup',
    id: 'followup_question',
    streamProtocol: 'text',
    onFinish: async (prompt, result) => {
      setFollowUpQuestion(result);
      await saveTurns(sessionId, turnsRef.current, false, result);
    },
    onError: (err) => {
      // Show the real problem and let the user retry; never invent a question.
      setAiError({
        message: describeClientError(err),
        retry: () => {
          setAiError(null);
          if (lastFollowUpPayload.current) complete(lastFollowUpPayload.current);
        },
      });
    }
  });

  const prevTurnsLength = useRef(turns.length);

  const scrollToBottom = useCallback(() => {
    // Only smooth scroll if a NEW turn was added or AI is streaming, NOT on historical initial load
    if (turns.length > prevTurnsLength.current || generatingFollowUp || generatingInitial) {
      setTimeout(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
      }, 50);
    }
  }, [turns.length, generatingFollowUp, generatingInitial]);

  useEffect(() => {
    scrollToBottom();
    prevTurnsLength.current = turns.length;
  }, [turns.length, followUpQuestion, finished, generatingFollowUp, completion, scrollToBottom]);


  const activeQuestion = followUpQuestion ?? activeQuestionState ?? initialCompletion;
  
  let displayDifficulty = initialDifficulty && initialDifficulty !== 'pending' ? initialDifficulty : 'pending';
  let displayQuestion = activeQuestion;
  
  if (displayQuestion) {
    const diffMatch = displayQuestion.match(/\*\*DIFFICULTY LEVEL:\*\*\s*(beginner|intermediate|advanced)/i);
    if (diffMatch) {
      displayDifficulty = diffMatch[1].toLowerCase();
      // Remove difficulty and thinking text
      displayQuestion = displayQuestion.replace(/\s*\*\*DIFFICULTY LEVEL:\*\*\s*(beginner|intermediate|advanced)/gi, '').trim();
      displayQuestion = displayQuestion.replace(/<thinking>[\s\S]*?<\/thinking>/g, '').trim();
    } else {
      displayQuestion = displayQuestion.replace(/<thinking>[\s\S]*?<\/thinking>/g, '').trim();
    }
  }

  const followUpCount = turns.filter(t => t.isFollowUp).length;

  const handleSubmit = async () => {
    const text = currentAnswer.trim();
    if (!text || evaluating || generatingFollowUp) return;

    setEvaluating(true);
    setAiError(null);

    let response;
    try {
      response = await evaluateAnswer(
        sessionId,
        displayQuestion, // Pass stripped question to avoid confusing the evaluator
        text,
        codeSnippet,
        displayDifficulty // Passing the level for adaptive evaluation strictness
      );
    } catch (err) {
      response = { ok: false as const, error: describeClientError(err) };
    }

    if (!response.ok) {
      // Keep the answer so the user can resubmit; a failed call is not a wrong answer.
      setAiError({ message: response.error });
      setEvaluating(false);
      return;
    }
    const result = response.result;

    const turn: QuizTurn = {
      question: displayQuestion,
      userAnswer: text,
      score: result.score,
      feedback: result.feedback,
      weakSpots: result.weakSpots,
      isFollowUp: followUpQuestion !== null,
    };

    const newTurns = [...turns, turn];
    setTurns(newTurns);
    setCurrentAnswer('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
    setEvaluating(false);

    // Decide: understood, too weak, or probe further?
    const saveQuestionText = turns.length === 0 ? displayQuestion : null;

    if (result.understood || followUpCount >= MAX_FOLLOWUPS) {
      // Clearly understood or ran out of follow-ups
      setFinished(true);
      setFollowUpQuestion(null);
      await saveTurns(sessionId, newTurns, true, null, saveQuestionText);
    } else if (result.score < MIN_SCORE_FOR_FOLLOWUP) {
      // Score too low — student doesn't know enough for a meaningful follow-up
      setFinished(true);
      setFollowUpQuestion(null);
      await saveTurns(sessionId, newTurns, true, null, saveQuestionText);
    } else {
      // Score 20-79: partial understanding — always probe further
      const spots = result.weakSpots.length > 0
        ? result.weakSpots
        : ['Partial understanding — needs deeper explanation'];
      setFollowUpQuestion(null);
      setCompletion('');
      await saveTurns(sessionId, newTurns, false, null, saveQuestionText);
      const payload = JSON.stringify({
        sessionId,
        originalQuestion: displayQuestion,
        userAnswer: text,
        codeSnippet,
        weakSpots: spots,
        difficultyLevel: displayDifficulty
      });
      lastFollowUpPayload.current = payload;
      complete(payload);
    }
  };

  const bestScore = turns.length > 0 ? Math.max(...turns.map(t => t.score)) : 0;
  const finalVerdict = bestScore >= 80 ? 'strong' : bestScore >= 30 ? 'partial' : 'weak';
  const allWeakSpots = [...new Set(turns.flatMap(t => t.weakSpots))];

  const initialCount = initialTurns.length;

  return (
    <div className="space-y-4 sm:space-y-6 max-w-3xl mx-auto px-3 sm:px-6 py-4 sm:py-6">
      {/* header */}
      <div className="flex items-center justify-between text-sm mb-2">
        <span className="text-neutral-400 text-xs sm:text-sm">Deep Understanding Check</span>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-purple-400 px-2 py-0.5 bg-purple-500/10 rounded">{language}</span>
          <DifficultyBadge difficulty={displayDifficulty} />
        </div>
      </div>

      <CodeBlock code={codeSnippet} language={language} />

      {turns.map((turn, i) => (
        <ConversationTurn key={i} turn={turn} finished={finished} animate={i >= initialCount} />
      ))}

      {/* generating follow-up indicator or streaming text */}
      {generatingFollowUp && (
        <div className="flex gap-3" aria-live="polite" aria-busy="true">
          <LoadingLogo size={48} animated />
          <div className="bg-neutral-800 rounded-lg p-4 flex-1">
            {completion ? (
              <>
                <p className="text-white">{completion}</p>
                <span className="text-xs text-yellow-500 mt-2 block font-medium">Follow-up question</span>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <LoadingLogo size={24} animated />
                <span className="text-neutral-400 text-sm">Preparing a follow-up question...</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* active question + input (if not finished) */}
      {!finished && !generatingFollowUp && !isRejected && (
        <>
          {/* show current question */}
          <div className="flex gap-3">
            <LoadingLogo size={48} animated={generatingInitial} />
            <div className="bg-neutral-800 rounded-lg p-4 flex-1" aria-live="polite" aria-busy={!displayQuestion}>
              {displayQuestion ? (
                <WordReveal key={turns.length} text={displayQuestion} className="text-white" />
              ) : aiError ? (
                <span className="text-neutral-400 text-sm">No question yet.</span>
              ) : (
                <div className="space-y-2" role="status">
                  <span className="text-neutral-400 text-sm">Checking your code and preparing a question (usually 5–15 seconds)...</span>
                  <div className="h-3 w-full rounded bg-neutral-700/60 animate-pulse" />
                  <div className="h-3 w-4/5 rounded bg-neutral-700/60 animate-pulse" />
                  <div className="h-3 w-3/5 rounded bg-neutral-700/60 animate-pulse" />
                </div>
              )}
              {followUpQuestion && (
                <span className="text-xs text-yellow-500 mt-2 block font-medium">Follow-up question</span>
              )}
            </div>
          </div>

          {/* answer input */}
          {!generatingInitial && activeQuestion && (
            <div className="ml-0 sm:ml-[3.75rem] space-y-3">
              <label htmlFor="answer-input" className="sr-only">Your answer</label>
              <div
                className={`relative rounded-2xl bg-neutral-900/80 border border-neutral-700 shadow-sm focus-within:shadow-lg focus-within:ring-2 focus-within:ring-purple-500 focus-within:border-purple-400 transition-all duration-300 overflow-hidden ${evaluating ? 'opacity-60 pointer-events-none' : ''}`}
                style={{ minHeight: '60px' }}
              >
                {mounted ? (
                  <Editor
                    value={currentAnswer}
                    onValueChange={c => setCurrentAnswer(c)}
                    highlight={code => Prism.highlight(code, Prism.languages.javascript, 'javascript')}
                    padding={16}
                    textareaId="answer-input"
                    textareaClassName="focus:outline-none placeholder:text-neutral-500 placeholder:italic placeholder:font-sans"
                    preClassName="font-mono text-sm sm:text-[15px] leading-relaxed"
                    className="w-full text-white font-mono text-sm sm:text-[15px] min-h-[60px]"
                    placeholder="Explain your understanding or paste fixes..."
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                        e.preventDefault();
                        handleSubmit();
                      }
                    }}
                    disabled={evaluating}
                  />
                ) : (
                  <div className="w-full text-neutral-500 font-sans text-[15px] p-4 min-h-[60px] italic">
                    Loading editor...
                  </div>
                )}
              </div>
              <button
                onClick={handleSubmit}
                disabled={!currentAnswer.trim() || evaluating}
                className="w-full py-3 bg-white text-black font-bold text-lg rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {evaluating ? <><LoadingLogo size={22} /> Evaluating</> : 'Submit Answer'}
              </button>
              <p className="hidden sm:block text-xs text-neutral-500 text-center">
                Ctrl+Enter (⌘+Enter on Mac) also submits · up to 4,000 characters
              </p>
            </div>
          )}
        </>
      )}

      {aiError && !finished && (
        <div role="alert" className="p-4 rounded-lg bg-red-900/20 border border-red-700 text-red-300 text-sm flex flex-col sm:flex-row sm:items-center gap-3 sm:justify-between">
          <span>{aiError.message}</span>
          {aiError.retry && (
            <button
              onClick={aiError.retry}
              className="shrink-0 px-4 py-2 rounded-lg border border-red-500/50 text-red-200 hover:bg-red-500/10 transition-colors"
            >
              Try again
            </button>
          )}
        </div>
      )}

      {isRejected && (
        <div role="alert" className="p-4 rounded-lg bg-red-900/20 border border-red-700 text-red-300 text-sm space-y-3">
          <p>{(initialCompletion || "This doesn't look like code.").replace(/^REJECTED:\s*/, '')}</p>
          <Link href="/dashboard/new" className="inline-block text-purple-300 hover:underline">← Paste a different snippet</Link>
        </div>
      )}

      {finished && (
        <FinalVerdict
          verdict={finalVerdict}
          bestScore={bestScore}
          weakSpots={allWeakSpots}
        />
      )}

      <div ref={bottomRef} />
    </div>
  );
}

