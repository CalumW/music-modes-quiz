interface ResultsScreenProps {
  score: number;
  total: number;
}

export function ResultsScreen({ score, total }: ResultsScreenProps) {
  return (
    // Same explicit bg-white/text-gray-900 treatment as QuestionCard's card, for the
    // same reason -- an explicit light background needs explicit text color, it can't
    // rely on inheriting the page's dark-mode-aware foreground color.
    <div className="flex flex-col items-center gap-4 rounded-lg border border-gray-200 bg-white p-6 text-center text-gray-900 shadow">
      <h1 className="text-2xl font-semibold">Quiz complete!</h1>
      <p className="text-lg">
        You scored {score} / {total}
      </p>
    </div>
  );
}
