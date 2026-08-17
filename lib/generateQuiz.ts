import type {
  AnswerOption,
  ContentPools,
  GeneratedPart,
  GeneratedQuestion,
  GeneratedQuiz,
} from './types';

// Fisher-Yates shuffle -- returns a new array, doesn't mutate the input.
function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function sample<T>(items: T[], count: number): T[] {
  return shuffle(items).slice(0, count);
}

// 2 random distractors (excluding correct) + correct, shuffled into a fixed 3-tuple.
// The cast is safe (not an `any` escape hatch): distractors.length is always 2 by
// construction, so the array is always exactly length 3.
function buildOptions(
  correct: AnswerOption,
  pool: AnswerOption[],
): [AnswerOption, AnswerOption, AnswerOption] {
  const distractors = sample(
    pool.filter((option) => option.id !== correct.id),
    2,
  );
  return shuffle([correct, ...distractors]) as [AnswerOption, AnswerOption, AnswerOption];
}

export function generateQuiz(pools: ContentPools): GeneratedQuiz {
  const selectedAudioItems = sample(pools.audioItems, 5);

  return selectedAudioItems.map((audioItem): GeneratedQuestion => {
    const correctMode = pools.partAAnswerPool.find(
      (option) => option.id === audioItem.correctAnswerId,
    );
    if (!correctMode) {
      throw new Error(`No Part A answer option found for id "${audioItem.correctAnswerId}"`);
    }

    const partA: GeneratedPart = {
      type: 'audio',
      prompt: audioItem.prompt,
      audioSrc: audioItem.audioSrc,
      options: buildOptions(correctMode, pools.partAAnswerPool),
      correctOptionId: correctMode.id,
    };

    // Independent 50/50 pick, unrelated to the audio item or its correct answer.
    const template =
      pools.followUpQuestions[Math.floor(Math.random() * pools.followUpQuestions.length)];

    // The correct Part B answer is whichever pool entry's id matches Part A's correct
    // mode -- same lookup approach as substituting {mode} into the prompt below.
    const correctFollowUp = template.answerPool.find((option) => option.id === correctMode.id);
    if (!correctFollowUp) {
      throw new Error(`No answer in template "${template.id}" for mode id "${correctMode.id}"`);
    }

    const partB: GeneratedPart = {
      type: 'text',
      prompt: template.prompt.replace('{mode}', correctMode.label),
      options: buildOptions(correctFollowUp, template.answerPool),
      correctOptionId: correctFollowUp.id,
    };

    return {
      id: audioItem.id,
      partA,
      partB,
    };
  });
}
