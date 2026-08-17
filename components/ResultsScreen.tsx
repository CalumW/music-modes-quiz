interface ResultsScreenProps {
  score: number;
  total: number;
}

export function ResultsScreen({ score, total }: ResultsScreenProps) {
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <h1 className="text-2xl font-semibold">Quiz complete!</h1>
      <p className="text-lg">
        You scored {score} / {total}
      </p>
    </div>
  );
}
