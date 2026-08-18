import Link from 'next/link';
import { primaryButtonClassName } from '@/lib/styles';

export default function Home() {
  return (
    <main className="mx-auto flex max-w-xl flex-col items-center gap-6 p-8 text-center">
      <h1 className="text-3xl font-semibold">Musical Modes Quiz</h1>
      <p className="text-lg text-gray-600">
        Listen to a clip, identify the mode, then answer a follow-up question about its
        characteristics. 5 questions per playthrough.
      </p>
      <Link href="/quiz" className={primaryButtonClassName}>
        Start Quiz
      </Link>
    </main>
  );
}
