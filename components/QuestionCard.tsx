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
  return (
    <div className="flex flex-col gap-4">
      <p className="text-lg font-medium">{part.prompt}</p>

      {part.type === 'audio' && part.audioSrc && <AudioPlayer src={part.audioSrc} />}

      <div className="flex flex-col gap-2">
        {part.options.map((option) => {
          const isCorrectOption = option.id === part.correctOptionId;
          const isSelectedOption = option.id === selectedOptionId;

          // Not answered yet: same neutral style for every option (no hinting).
          // Answered: correct option always highlighted green, the option the user
          // picked (if wrong) highlighted red, everything else dimmed.
          let stateClasses = 'border-gray-300 hover:bg-gray-100';
          if (isAnswered) {
            if (isCorrectOption) {
              stateClasses = 'border-green-600 bg-green-100';
            } else if (isSelectedOption) {
              stateClasses = 'border-red-600 bg-red-100';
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
              className={`rounded border px-4 py-2 text-left disabled:cursor-default ${stateClasses}`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
