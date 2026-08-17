interface ProgressBarProps {
  current: number;
  total: number;
}

export function ProgressBar({ current, total }: ProgressBarProps) {
  const percent = Math.round((current / total) * 100);

  return (
    <div className="flex flex-col gap-1">
      <p className="text-sm text-gray-600">
        Part {current} of {total}
      </p>
      <div className="h-2 w-full rounded bg-gray-200">
        <div className="h-2 rounded bg-blue-600 transition-all" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
