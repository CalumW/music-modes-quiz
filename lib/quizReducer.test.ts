import { describe, expect, it } from 'vitest';
import {
  quizReducer,
  initialQuizState,
  getCurrentPart,
  getPartNumber,
  type QuizState,
} from './quizReducer';
import type { GeneratedPart, GeneratedQuestion, GeneratedQuiz } from './types';

// A minimal fake quiz -- the reducer only ever compares option ids to
// correctOptionId, so the content doesn't need to be real mode data.
function makePart(): GeneratedPart {
  return {
    type: 'audio',
    prompt: 'prompt',
    options: [
      { id: 'correct', label: 'correct' },
      { id: 'wrong-a', label: 'wrong-a' },
      { id: 'wrong-b', label: 'wrong-b' },
    ],
    correctOptionId: 'correct',
  };
}

function makeQuiz(): GeneratedQuiz {
  return Array.from({ length: 5 }, (_, i): GeneratedQuestion => ({
    id: `q${i}`,
    partA: makePart(),
    partB: makePart(),
  }));
}

// Convenience: state right after starting a quiz, before any answers.
function startedState(): QuizState {
  return quizReducer(initialQuizState, { type: 'INIT_QUIZ', quiz: makeQuiz() });
}

describe('quizReducer', () => {
  describe('INIT_QUIZ', () => {
    it('starts the quiz at question 0, Part A, with score 0', () => {
      const quiz = makeQuiz();
      const state = quizReducer(initialQuizState, { type: 'INIT_QUIZ', quiz });

      expect(state).toEqual({
        status: 'in-progress',
        quiz,
        currentQuestionIndex: 0,
        currentPart: 'A',
        selectedOptionId: null,
        isAnswered: false,
        score: 0,
      });
    });
  });

  describe('SELECT_ANSWER', () => {
    it('marks the part answered and increments score on a correct answer', () => {
      const state = quizReducer(startedState(), { type: 'SELECT_ANSWER', optionId: 'correct' });

      expect(state.isAnswered).toBe(true);
      expect(state.selectedOptionId).toBe('correct');
      expect(state.score).toBe(1);
    });

    it('marks the part answered but does not increment score on a wrong answer', () => {
      const state = quizReducer(startedState(), { type: 'SELECT_ANSWER', optionId: 'wrong-a' });

      expect(state.isAnswered).toBe(true);
      expect(state.selectedOptionId).toBe('wrong-a');
      expect(state.score).toBe(0);
    });

    it('is a no-op once the current part is already answered', () => {
      const answered = quizReducer(startedState(), { type: 'SELECT_ANSWER', optionId: 'correct' });
      const secondAttempt = quizReducer(answered, { type: 'SELECT_ANSWER', optionId: 'wrong-a' });

      // Reference equality, not just equal contents: the reducer's guard clause
      // returns the exact same `state` object rather than building a new one, so a
      // real no-op means `toBe`, not `toEqual`.
      expect(secondAttempt).toBe(answered);
    });

    it('is a no-op when there is no active quiz', () => {
      const result = quizReducer(initialQuizState, { type: 'SELECT_ANSWER', optionId: 'correct' });
      expect(result).toBe(initialQuizState);
    });
  });

  describe('NEXT_PART', () => {
    it('is a no-op until the current part has been answered', () => {
      const state = startedState();
      const result = quizReducer(state, { type: 'NEXT_PART' });
      expect(result).toBe(state);
    });

    it('moves from Part A to Part B of the same question, resetting the answer', () => {
      const answered = quizReducer(startedState(), { type: 'SELECT_ANSWER', optionId: 'correct' });
      const next = quizReducer(answered, { type: 'NEXT_PART' });

      expect(next.currentQuestionIndex).toBe(0);
      expect(next.currentPart).toBe('B');
      expect(next.selectedOptionId).toBeNull();
      expect(next.isAnswered).toBe(false);
    });

    it('moves from Part B to the next question\'s Part A', () => {
      let state = startedState();
      state = quizReducer(state, { type: 'SELECT_ANSWER', optionId: 'correct' }); // answer Q0 A
      state = quizReducer(state, { type: 'NEXT_PART' }); // -> Q0 B
      state = quizReducer(state, { type: 'SELECT_ANSWER', optionId: 'correct' }); // answer Q0 B
      state = quizReducer(state, { type: 'NEXT_PART' }); // -> Q1 A

      expect(state.currentQuestionIndex).toBe(1);
      expect(state.currentPart).toBe('A');
      expect(state.selectedOptionId).toBeNull();
      expect(state.isAnswered).toBe(false);
      expect(state.status).toBe('in-progress');
    });

    it('completes the quiz after the last question\'s Part B is answered', () => {
      let state = startedState();

      for (let q = 0; q < 5; q++) {
        state = quizReducer(state, { type: 'SELECT_ANSWER', optionId: 'correct' }); // Part A
        state = quizReducer(state, { type: 'NEXT_PART' }); // -> Part B
        state = quizReducer(state, { type: 'SELECT_ANSWER', optionId: 'correct' }); // Part B

        if (q < 4) {
          state = quizReducer(state, { type: 'NEXT_PART' }); // -> next question's Part A
        }
      }

      // One more NEXT_PART: last question's Part B -> complete.
      state = quizReducer(state, { type: 'NEXT_PART' });

      expect(state.status).toBe('complete');
      expect(state.score).toBe(10);
    });
  });

  describe('getCurrentPart', () => {
    it('returns null when there is no active quiz', () => {
      expect(getCurrentPart(initialQuizState)).toBeNull();
    });

    it('returns Part A or Part B of the current question depending on currentPart', () => {
      const quiz = makeQuiz();
      const state = quizReducer(initialQuizState, { type: 'INIT_QUIZ', quiz });

      expect(getCurrentPart(state)).toBe(quiz[0].partA);

      const onPartB = { ...state, currentPart: 'B' as const };
      expect(getCurrentPart(onPartB)).toBe(quiz[0].partB);
    });
  });

  describe('getPartNumber', () => {
    it('reports the correct 1-based position among all 10 parts', () => {
      const base = startedState();

      expect(getPartNumber(base)).toBe(1); // Q0 Part A
      expect(getPartNumber({ ...base, currentPart: 'B' })).toBe(2); // Q0 Part B
      expect(getPartNumber({ ...base, currentQuestionIndex: 2, currentPart: 'A' })).toBe(5); // Q2 Part A
      expect(getPartNumber({ ...base, currentQuestionIndex: 4, currentPart: 'B' })).toBe(10); // Q4 Part B
    });
  });
});
