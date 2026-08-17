import type { AnswerOption, AudioItem, ContentPools, FollowUpQuestion } from './types';

// The 7 modes are real, fixed domain facts (not placeholder content) -- every pool
// keyed by mode uses these same ids so a mode's audio item, Part A answer option, and
// Part B answer option can all be matched up by id.
const MODES: AnswerOption[] = [
  { id: 'ionian', label: 'Ionian' },
  { id: 'dorian', label: 'Dorian' },
  { id: 'phrygian', label: 'Phrygian' },
  { id: 'lydian', label: 'Lydian' },
  { id: 'mixolydian', label: 'Mixolydian' },
  { id: 'aeolian', label: 'Aeolian' },
  { id: 'locrian', label: 'Locrian' },
];

const partAAnswerPool: AnswerOption[] = MODES;

const audioItems: AudioItem[] = MODES.map((mode) => ({
  id: `audio-${mode.id}`,
  audioSrc: `/audio/placeholder-${mode.id}.wav`,
  prompt: 'What mode is this?',
  correctAnswerId: mode.id,
}));

// TODO: replace with real content. Labels are deliberately marked "Placeholder" so it's
// obvious which answers still need real music-theory text before this ships.
const b1: FollowUpQuestion = {
  id: 'b1',
  prompt: 'What are the emotional characteristics of the {mode} mode?',
  answerPool: MODES.map((mode) => ({
    id: mode.id,
    label: `Placeholder B1 answer — ${mode.label}`,
  })),
};

const b2: FollowUpQuestion = {
  id: 'b2',
  prompt: 'What alterations are made to the scale in the {mode} mode?',
  answerPool: MODES.map((mode) => ({
    id: mode.id,
    label: `Placeholder B2 answer — ${mode.label}`,
  })),
};

export const contentPools: ContentPools = {
  audioItems,
  partAAnswerPool,
  followUpQuestions: [b1, b2],
};
