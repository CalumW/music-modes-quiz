import type { GeneratedPart } from '@/lib/types';
import { AudioPlayer } from './AudioPlayer';

interface QuestionCardProps {
  part: GeneratedPart;
  selectedOptionId: string | null;
  isAnswered: boolean;
  onSelectAnswer: (optionId: string) => void;
}

export function QuestionCard({
  part,
  selectedOptionId,
  isAnswered,
  onSelectAnswer,
}: QuestionCardProps) {
  // Whether the user's own pick was right -- drives the status line below, separate
  // from per-option isCorrectOption/isSelectedOption which drive individual button state.
  const answeredCorrectly = isAnswered && selectedOptionId === part.correctOptionId;

  return (
    // Explicit bg-white/text-gray-900 here rather than relying on the page's dark-mode
    // inherited colors (see globals.css) -- same reasoning as the option state colors
    // below: this card's background doesn't adapt to color scheme, so its text can't
    // be left to inheritance either.
    <div className="flex flex-col gap-4 rounded-lg border border-gray-200 bg-white p-6 text-gray-900 shadow">
      <p className="text-lg font-medium">{part.prompt}</p>

      {part.type === 'audio' && part.audioSrc && <AudioPlayer src={part.audioSrc} />}

      {isAnswered && (
        <p className={`font-medium ${answeredCorrectly ? 'text-green-700' : 'text-red-700'}`}>
          {answeredCorrectly ? 'Correct!' : 'Not quite — the correct answer is highlighted below.'}
        </p>
      )}

      <div className="flex flex-col gap-2">
        {part.options.map((option) => {
          const isCorrectOption = option.id === part.correctOptionId;
          const isSelectedOption = option.id === selectedOptionId;

          // Not answered yet: same neutral style for every option (no hinting).
          // Answered: correct option always highlighted green, the option the user
          // picked (if wrong) highlighted red, everything else dimmed.
          // Explicit text-gray-900 on every state with a pale, non-adapting background --
          // body's inherited text color flips to near-white in dark mode (globals.css),
          // but bg-green-100/bg-red-100/bg-gray-100 stay pale regardless of color scheme,
          // so label legibility can't be left to inheritance here.
          let stateClasses = 'border-gray-300 hover:bg-gray-100 hover:text-gray-900';
          if (isAnswered) {
            if (isCorrectOption) {
              stateClasses = 'border-green-600 bg-green-100 text-gray-900';
            } else if (isSelectedOption) {
              stateClasses = 'border-red-600 bg-red-100 text-gray-900';
            } else {
              stateClasses = 'border-gray-300 opacity-60';
            }
          }

          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onSelectAnswer(option.id)}
              disabled={isAnswered}
              className={`flex items-center justify-between gap-2 rounded border px-4 py-2 text-left disabled:cursor-default ${stateClasses}`}
            >
              <span>{option.label}</span>
              {isAnswered && isCorrectOption && (
                <span className="text-sm font-semibold whitespace-nowrap">✓ Correct</span>
              )}
              {isAnswered && isSelectedOption && !isCorrectOption && (
                <span className="text-sm font-semibold whitespace-nowrap">✗ Your answer</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
