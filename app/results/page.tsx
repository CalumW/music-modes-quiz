import Link from 'next/link';
import { ResultsScreen } from '@/components/ResultsScreen';
import { TOTAL_PARTS } from '@/lib/quizReducer';
import { primaryButtonClassName } from '@/lib/styles';

interface ResultsPageProps {
  // As of Next.js 15+, searchParams is a Promise, not a plain object -- must be awaited.
  searchParams: Promise<{ score?: string }>;
}

export default async function ResultsPage({ searchParams }: ResultsPageProps) {
  const { score } = await searchParams;
  const parsedScore = Number(score);
  // Defends against someone landing here without going through /quiz (direct URL,
  // back/forward navigation) -- a route boundary is user-controlled input.
  const safeScore = Number.isFinite(parsedScore) ? parsedScore : 0;

  return (
    <main className="mx-auto flex max-w-xl flex-col items-center gap-6 p-8">
      <ResultsScreen score={safeScore} total={TOTAL_PARTS} />
      <Link href="/quiz" className={primaryButtonClassName}>
        Play again
      </Link>
    </main>
  );
}
