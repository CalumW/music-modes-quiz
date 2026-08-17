import type { GeneratedPart, GeneratedQuiz } from './types';

export const TOTAL_PARTS = 10;

export interface QuizState {
  status: 'idle' | 'in-progress' | 'complete';
  quiz: GeneratedQuiz | null;
  currentQuestionIndex: number; // 0-4
  currentPart: 'A' | 'B';
  selectedOptionId: string | null;
  isAnswered: boolean;
  score: number; // correct parts, out of TOTAL_PARTS
}

export const initialQuizState: QuizState = {
  status: 'idle',
  quiz: null,
  currentQuestionIndex: 0,
  currentPart: 'A',
  selectedOptionId: null,
  isAnswered: false,
  score: 0,
};

export type QuizAction =
  | { type: 'INIT_QUIZ'; quiz: GeneratedQuiz }
  | { type: 'SELECT_ANSWER'; optionId: string }
  | { type: 'NEXT_PART' };

export function quizReducer(state: QuizState, action: QuizAction): QuizState {
  switch (action.type) {
    case 'INIT_QUIZ':
      return {
        ...initialQuizState,
        status: 'in-progress',
        quiz: action.quiz,
      };

    case 'SELECT_ANSWER': {
      // Already-answered parts and answers with no active quiz are no-ops -- the
      // reducer is the actual guard against double-answering, not just disabled UI.
      if (state.isAnswered || !state.quiz) return state;

      const currentPart = getCurrentPart(state);
      if (!currentPart) return state;

      const isCorrect = action.optionId === currentPart.correctOptionId;

      return {
        ...state,
        selectedOptionId: action.optionId,
        isAnswered: true,
        score: isCorrect ? state.score + 1 : state.score,
      };
    }

    case 'NEXT_PART': {
      // Can't advance past an unanswered part -- this is what makes the quiz
      // forward-only: there's simply no action that moves currentPart/currentQuestionIndex
      // backward.
      if (!state.isAnswered || !state.quiz) return state;

      if (state.currentPart === 'A') {
        return { ...state, currentPart: 'B', selectedOptionId: null, isAnswered: false };
      }

      const isLastQuestion = state.currentQuestionIndex === state.quiz.length - 1;
      if (isLastQuestion) {
        return { ...state, status: 'complete' };
      }

      return {
        ...state,
        currentQuestionIndex: state.currentQuestionIndex + 1,
        currentPart: 'A',
        selectedOptionId: null,
        isAnswered: false,
      };
    }

    default:
      return state;
  }
}

// The GeneratedPart currently on screen, derived from state rather than duplicated in it.
export function getCurrentPart(state: QuizState): GeneratedPart | null {
  if (!state.quiz) return null;
  const question = state.quiz[state.currentQuestionIndex];
  if (!question) return null;
  return state.currentPart === 'A' ? question.partA : question.partB;
}

// 1-based position among all 10 parts, e.g. question 2's Part B is part 4 of 10.
export function getPartNumber(state: QuizState): number {
  return state.currentQuestionIndex * 2 + (state.currentPart === 'B' ? 1 : 0) + 1;
}
