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

const b1Text: Record<string, string> = {
  ionian: 'Bright, happy, and stable — the "default" major sound.',
  dorian: 'Mellow but hopeful; minor with a lifted, jazzy edge.',
  phrygian: 'Dark, tense, exotic — a flamenco/metal feel.',
  lydian: 'Dreamy, floating, slightly unresolved brightness.',
  mixolydian: 'Bluesy, confident major with a laid-back edge.',
  aeolian: 'Sad, introspective — the natural minor sound.',
  locrian: 'Unstable, dissonant, rarely used as a "home" sound.',
};

const b2Text: Record<string, string> = {
  ionian: 'No alterations (major)',
  dorian: 'Flat 3rd, flat 7th',
  phrygian: 'Flat 2nd, flat 3rd, flat 6th, flat 7th',
  lydian: 'Sharp 4th',
  mixolydian: 'Flat 7th',
  aeolian: 'Flat 3rd, flat 6th, flat 7th (natural minor)',
  locrian: 'Flat 2nd, flat 3rd, flat 5th, flat 6th, flat 7th',
};

const partAAnswerPool: AnswerOption[] = MODES;

const audioItems: AudioItem[] = MODES.map((mode) => ({
  id: `audio-${mode.id}`,
  audioSrc: `/audio/${mode.id}.mp3`,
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
    label: b1Text[mode.id],
  })),
};

const b2: FollowUpQuestion = {
  id: 'b2',
  prompt: 'What alterations are made to the scale in the {mode} mode?',
  answerPool: MODES.map((mode) => ({
    id: mode.id,
    label: b2Text[mode.id],
  })),
};

export const contentPools: ContentPools = {
  audioItems,
  partAAnswerPool,
  followUpQuestions: [b1, b2],
};
