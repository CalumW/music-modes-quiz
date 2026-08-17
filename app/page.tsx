import Link from 'next/link';

export default function Home() {
  return (
    <main className="mx-auto flex max-w-xl flex-col items-center gap-6 p-8 text-center">
      <h1 className="text-3xl font-semibold">Musical Modes Quiz</h1>
      <p className="text-lg text-gray-600">
        Listen to a clip, identify the mode, then answer a follow-up question about its
        characteristics. 5 questions per playthrough.
      </p>
      <Link href="/quiz" className="rounded bg-blue-600 px-6 py-2 text-white hover:bg-blue-700">
        Start Quiz
      </Link>
    </main>
  );
}
