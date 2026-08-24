import { describe, expect, it } from 'vitest';
import { generateQuiz } from './generateQuiz';
import { contentPools } from './contentPools';
import type { AnswerOption } from './types';

const ITERATIONS = 100;

const [b1, b2] = contentPools.followUpQuestions;

function findLabel(pool: AnswerOption[], id: string): string {
  const match = pool.find((option) => option.id === id);
  if (!match) throw new Error(`Test setup error: no option with id "${id}" in pool`);
  return match.label;
}

// True if every option's {id, label} pair is an exact entry in `pool` -- i.e. every
// option really did come from that pool, not just share an id with something in it.
function allOptionsMatchPool(options: AnswerOption[], pool: AnswerOption[]): boolean {
  return options.every((option) =>
    pool.some((poolEntry) => poolEntry.id === option.id && poolEntry.label === option.label),
  );
}

describe('generateQuiz', () => {
  describe('question selection', () => {
    it('always returns exactly 5 questions', () => {
      for (let i = 0; i < ITERATIONS; i++) {
        expect(generateQuiz(contentPools)).toHaveLength(5);
      }
    });

    it('never repeats an audio item within a quiz', () => {
      for (let i = 0; i < ITERATIONS; i++) {
        const quiz = generateQuiz(contentPools);
        const questionIds = quiz.map((question) => question.id);
        expect(new Set(questionIds).size).toBe(questionIds.length);
      }
    });
  });

  describe('part structure', () => {
    it('always gives every part exactly 3 unique options, including the correct one', () => {
      for (let i = 0; i < ITERATIONS; i++) {
        const quiz = generateQuiz(contentPools);
        for (const question of quiz) {
          for (const part of [question.partA, question.partB]) {
            expect(part.options).toHaveLength(3);

            const optionIds = part.options.map((option) => option.id);
            expect(new Set(optionIds).size).toBe(3);

            expect(optionIds).toContain(part.correctOptionId);
          }
        }
      }
    });
  });

  describe('Part B {mode} substitution', () => {
    it('always substitutes {mode} with Part A\'s correct mode label, never leaves it unsubstituted', () => {
      for (let i = 0; i < ITERATIONS; i++) {
        const quiz = generateQuiz(contentPools);
        for (const question of quiz) {
          const correctModeLabel = findLabel(contentPools.partAAnswerPool, question.partA.correctOptionId);

          expect(question.partB.prompt).not.toContain('{mode}');
          expect(question.partB.prompt).toContain(correctModeLabel);
        }
      }
    });
  });

  describe('answer pool isolation', () => {
    it('Part A options are always drawn from partAAnswerPool', () => {
      for (let i = 0; i < ITERATIONS; i++) {
        const quiz = generateQuiz(contentPools);
        for (const question of quiz) {
          expect(allOptionsMatchPool(question.partA.options, contentPools.partAAnswerPool)).toBe(true);
        }
      }
    });

    it('Part B options for a given question always come entirely from one template\'s pool, never mixed', () => {
      for (let i = 0; i < ITERATIONS; i++) {
        const quiz = generateQuiz(contentPools);
        for (const question of quiz) {
          const matchesB1 = allOptionsMatchPool(question.partB.options, b1.answerPool);
          const matchesB2 = allOptionsMatchPool(question.partB.options, b2.answerPool);

          // Exactly one should be true -- both false means contamination from
          // somewhere else (e.g. Part A's pool leaking in), both true would mean
          // b1 and b2 have identical labels (which would be a content bug).
          expect(matchesB1 !== matchesB2).toBe(true);
        }
      }
    });
  });
});
