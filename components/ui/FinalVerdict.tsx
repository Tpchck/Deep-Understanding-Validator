import Link from 'next/link';

type Verdict = 'strong' | 'partial' | 'weak';

interface FinalVerdictProps {
  verdict: Verdict;
  bestScore: number;
  weakSpots: string[];
}

const styles: Record<Verdict, { box: string; title: string; label: string }> = {
  strong: { box: 'bg-green-900/20 border-green-700', title: 'You understand this code well.', label: 'Strong understanding' },
  partial: { box: 'bg-yellow-900/20 border-yellow-700', title: 'You have a partial understanding.', label: 'Partial understanding' },
  weak: { box: 'bg-red-900/20 border-red-700', title: 'Your understanding needs work.', label: 'Weak understanding' },
};

export default function FinalVerdict({ verdict, bestScore, weakSpots }: FinalVerdictProps) {
  const s = styles[verdict];

  return (
    <section aria-labelledby="verdict-title" className={`p-6 rounded-lg border ${s.box}`}>
      <p className="text-xs uppercase tracking-wide text-neutral-400 mb-1">Session result · {s.label}</p>
      <h3 id="verdict-title" className="text-xl font-bold mb-1">{s.title}</h3>
      <p className="text-sm text-neutral-400 mb-4">Best score: {bestScore}%</p>

      {weakSpots.length > 0 && (
        <div className="mb-4 p-4 rounded-lg bg-neutral-950/50 border border-neutral-800">
          <p className="text-sm font-semibold text-neutral-200 mb-2">
            {verdict === 'weak' ? 'Review these topics before trying again:' : 'Gaps found during the session:'}
          </p>
          <ul className="space-y-1.5">
            {weakSpots.map((spot, i) => (
              <li key={i} className="flex gap-2 text-sm text-neutral-300">
                <span className="text-purple-400 shrink-0" aria-hidden="true">→</span>
                {spot}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6 pt-4 border-t border-neutral-700 flex flex-col sm:flex-row gap-3">
        <Link
          href="/dashboard/new"
          className="inline-flex justify-center items-center px-5 py-2.5 rounded-lg bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 text-white text-sm font-semibold transition-colors"
        >
          Start a new session
        </Link>
        <Link
          href="/dashboard"
          className="inline-flex justify-center items-center px-5 py-2.5 rounded-lg border border-neutral-700 text-neutral-300 hover:bg-neutral-900 text-sm transition-colors"
        >
          View history
        </Link>
      </div>
    </section>
  );
}
