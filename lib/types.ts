// Shared types for quiz content pools and generated quiz instances.
// See CLAUDE.md "Data shape" for the full spec these are derived from.

export interface AnswerOption {
  id: string;
  label: string;
}

// One of the 7 possible audio-based Part A items (one per mode).
export interface AudioItem {
  id: string;
  audioSrc: string;
  prompt: string; // same generic text for every item: "What mode is this?"
  correctAnswerId: string; // references AnswerOption.id in partAAnswerPool
}

// One of the 2 possible Part B templates (B1, B2) — each owns its own answer pool.
// answerPool has exactly 7 entries, one per mode, with ids matching partAAnswerPool
// (e.g. "dorian"). There's no static "correct answer" here: for a given generated
// question, the correct entry is whichever one's id matches Part A's correct mode,
// looked up at generation time — same as how {mode} gets substituted into prompt.
export interface FollowUpQuestion {
  id: string;
  prompt: string; // contains a "{mode}" placeholder
  answerPool: AnswerOption[]; // exactly 7, unique to this template, ids = mode ids
}

// Content pools — the only place question/answer text is edited by hand.
export interface ContentPools {
  audioItems: AudioItem[]; // exactly 7 (one per mode)
  partAAnswerPool: AnswerOption[]; // exactly 7 mode names, used only for Part A options
  followUpQuestions: FollowUpQuestion[]; // exactly 2 (B1, B2)
}

// A single generated, ready-to-render part (produced by generateQuiz.ts).
export interface GeneratedPart {
  type: 'audio' | 'text';
  prompt: string;
  audioSrc?: string; // present when type === 'audio'
  options: [AnswerOption, AnswerOption, AnswerOption];
  correctOptionId: string;
}

// A single generated question (Part A + its linked Part B).
export interface GeneratedQuestion {
  id: string;
  partA: GeneratedPart;
  partB: GeneratedPart;
}

// The full generated quiz instance — exactly 5 questions.
export type GeneratedQuiz = GeneratedQuestion[];
