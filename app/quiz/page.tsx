'use client';

import { useEffect, useReducer } from 'react';
import { useRouter } from 'next/navigation';
import { ProgressBar } from '@/components/ProgressBar';
import { QuestionCard } from '@/components/QuestionCard';
import { contentPools } from '@/lib/contentPools';
import { generateQuiz } from '@/lib/generateQuiz';
import {
  getCurrentPart,
  getPartNumber,
  initialQuizState,
  quizReducer,
  TOTAL_PARTS,
  type QuizState,
} from '@/lib/quizReducer';
import { primaryButtonClassName } from '@/lib/styles';

// Lazy initializer (useReducer's 3rd argument): runs once, synchronously, before the
// first render -- so the quiz exists from the very first paint. This avoids a
// generate-after-mount useEffect and the "loading" flash that would go with it.
function createInitialState(): QuizState {
  return { ...initialQuizState, status: 'in-progress', quiz: generateQuiz(contentPools) };
}

export default function QuizPage() {
  const router = useRouter();
  const [state, dispatch] = useReducer(quizReducer, undefined, createInitialState);

  // Navigation is a side effect reacting to state, not something we can do during
  // render -- so it belongs in an effect, triggered once status flips to 'complete'.
  useEffect(() => {
    if (state.status === 'complete') {
      router.push(`/results?score=${state.score}`);
    }
  }, [state.status, state.score, router]);

  if (state.status === 'complete') {
    return null;
  }

  const currentPart = getCurrentPart(state);
  if (!currentPart) {
    return null;
  }

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 p-8">
      <ProgressBar current={getPartNumber(state)} total={TOTAL_PARTS} />

      <QuestionCard
        part={currentPart}
        selectedOptionId={state.selectedOptionId}
        isAnswered={state.isAnswered}
        onSelectAnswer={(optionId) => dispatch({ type: 'SELECT_ANSWER', optionId })}
      />

      {state.isAnswered && (
        <button
          type="button"
          onClick={() => dispatch({ type: 'NEXT_PART' })}
          className={`self-start ${primaryButtonClassName}`}
        >
          Next
        </button>
      )}
    </main>
  );
}
