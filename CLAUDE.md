# CLAUDE.md

This file gives Claude Code context on this project so it behaves consistently across sessions.

## Project overview

A multiple-choice quiz web app about **musical modes**, built with Next.js (App Router)
and React.

The quiz has **5 questions per playthrough**, each split into **2 parts**, generated
randomly at the start of each quiz from fixed content pools (not hardcoded per-quiz):

1. **Part A (audio)**: an audio clip of a mode being played is chosen from a pool of 7
   possible clips (no repeats within a single quiz). The prompt is generic and the same
   for every item -- **"What mode is this?"** -- with 3 options randomly drawn from Part
   A's own pool of 7 possible modes (the correct mode is always included; the other 2 are
   random distractors from the pool).
2. **Part B (text)**: a follow-up question about the characteristics of the *correct* mode
   from Part A. Which of **2 possible follow-up question templates (B1 or B2)** is used is
   chosen **independently at random for each question** -- unrelated to which audio item
   was picked or what the user selected in Part A. There's no requirement for both to
   appear in a given playthrough. The two templates are:
   - **B1**: "What are the emotional characteristics of the `{mode}` mode?"
   - **B2**: "What alterations are made to the scale in the `{mode}` mode?"

   Each template's `{mode}` placeholder is filled in with Part A's *correct* mode name at
   generation time (e.g. "Dorian"), regardless of what the user actually selected. Each
   template has **its own separate pool of 7 possible answers** -- B1's pool and B2's pool
   are independent of each other and of Part A's pool. Part B shows 3 options randomly
   drawn (with the correct answer always included) from whichever template was picked.

So there are **three independent answer pools**: Part A's 7 modes, B1's 7 answers, and
B2's 7 answers -- never mixed. Each full quiz playthrough is procedurally assembled at
runtime: 5 audio items are sampled without repeats from the pool of 7, and each part's 3
visible options are sampled without repeats from that part's own answer pool.

**Scoring**: tracked per-part, out of 10 (not per-question) -- each of the 10 parts (5x
Part A + 5x Part B) is scored independently in the quiz reducer's `score` field. Immediate
feedback after each answer shows correct/incorrect *and* reveals the correct option when
the user was wrong.

## Tech stack

- **Framework**: Next.js 14+ (App Router, not Pages Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State management**: React hooks (`useState` / `useReducer`) -- no external state library
- **Audio playback**: native HTML5 `<audio>` element -- no external audio library unless a real need comes up
- **Package manager**: npm

## Project structure

```
app/
  layout.tsx           # Root layout
  page.tsx              # Landing / quiz start page
  quiz/
    page.tsx            # Quiz flow
  results/
    page.tsx            # Results screen
components/
  QuestionCard.tsx        # Renders a single part (audio or text) + its 3 options
  AudioPlayer.tsx          # Handles sound file playback + replay
  ProgressBar.tsx           # Shows progress across all 10 parts
  ResultsScreen.tsx
lib/
  contentPools.ts             # The 7 audio items, 7 answers, 2 Part B templates (source data)
  generateQuiz.ts               # Runtime generator: builds a randomized 5-question quiz instance
  types.ts                       # Shared TypeScript types
public/
  audio/                           # Sound files for Part A questions
```

## Data shape

Content is stored as **pools** in `lib/contentPools.ts`, and a live quiz is **generated**
at runtime by `lib/generateQuiz.ts` -- quiz instances are never hardcoded.

```ts
// lib/types.ts

interface AnswerOption {
  id: string;
  label: string;
}

// One of the 7 possible audio-based Part A items (one per mode)
interface AudioItem {
  id: string;
  audioSrc: string;
  prompt: string;                // same generic text for every item: "What mode is this?"
  correctAnswerId: string;       // references AnswerOption.id in partAAnswerPool (the correct mode)
  // Note: no link to a Part B template here -- B1/B2 is chosen at random per question
  // during generation, independent of which audio item was selected.
}

// One of the 2 possible Part B templates -- each owns its own answer pool
// B1: "What are the emotional characteristics of the {mode} mode?"
// B2: "What alterations are made to the scale in the {mode} mode?"
//
// answerPool has exactly 7 entries, one per mode, with ids matching partAAnswerPool
// (e.g. "dorian"). There is no static "correct answer" on the template itself -- for a
// given generated question, the correct entry is whichever pool item's id matches Part
// A's correct mode, looked up the same way the {mode} placeholder is substituted.
interface FollowUpQuestion {
  id: string;
  prompt: string;                // contains a "{mode}" placeholder
  answerPool: AnswerOption[];    // exactly 7, unique to this template, ids = mode ids (not shared with B's sibling or Part A)
}

// Content pools (source data -- lib/contentPools.ts)
interface ContentPools {
  audioItems: AudioItem[];           // exactly 7 (one per mode)
  partAAnswerPool: AnswerOption[];   // exactly 7 mode names, used only for Part A options
  followUpQuestions: FollowUpQuestion[]; // exactly 2 (B1, B2), each with its own 7-item answerPool
}

// A single generated, ready-to-render part (produced by generateQuiz.ts)
interface GeneratedPart {
  type: 'audio' | 'text';
  prompt: string;
  audioSrc?: string;                          // present when type === 'audio'
  options: [AnswerOption, AnswerOption, AnswerOption]; // 3 options, shuffled, includes the correct one
  correctOptionId: string;
}

// A single generated question (Part A + its linked Part B)
interface GeneratedQuestion {
  id: string;
  partA: GeneratedPart;
  partB: GeneratedPart;
}

// The full generated quiz instance -- exactly 5 questions
type GeneratedQuiz = GeneratedQuestion[];
```

**Generation logic** (`lib/generateQuiz.ts`), run once when the quiz starts:

1. Randomly select 5 of the 7 `audioItems`, no repeats.
2. For each selected audio item:
   - Build Part A: sample 2 random distractors from `partAAnswerPool` (excluding the
     correct answer), add the correct answer, shuffle the 3 into `options`.
   - Randomly pick **either B1 or B2** from `followUpQuestions` (independent 50/50 choice,
     unrelated to the audio item or its correct answer). There's no requirement that both
     appear across the 5 questions.
   - Render the chosen template's `prompt` by substituting `{mode}` with the *label* of
     Part A's correct mode (looked up from `partAAnswerPool` via the audio item's
     `correctAnswerId`) -- e.g. `{mode}` becomes `"Dorian"`, producing "What are the
     emotional characteristics of the Dorian mode?".
   - Build Part B using **that template's own `answerPool`**: look up the correct answer
     by finding the pool entry whose `id` matches Part A's correct mode id, sample 2 random
     distractors from the remaining 6, add the correct answer, shuffle. Never draw from
     `partAAnswerPool` or the other template's pool.
3. Return the array of 5 `GeneratedQuestion` objects as the live quiz state.

This generation step should be a pure function (same inputs → new random quiz each call)
so it's easy to test independently of React.

## Conventions

These aren't arbitrary -- they're here so the codebase stays consistent and so choices
don't need to be re-explained every session. Feel free to ask why any of these exist.

- Use **function components** with hooks -- no class components.
- Prefer **named exports** over default exports for components, except for `page.tsx` and `layout.tsx` files (Next.js requires default exports there).
- Keep components **presentational where possible** -- quiz state (current question/part index, answers, score) lives in a single parent component or reducer, not scattered across children. The *generated* quiz data is produced once by `generateQuiz.ts` and then treated as read-only input to that reducer.
- Use `useReducer` for quiz state -- with 10 parts and two question types, this is past the point where multiple `useState` calls stay readable. Model transitions explicitly (e.g. `INIT_QUIZ`, `PLAY_AUDIO`, `SELECT_ANSWER`, `NEXT_PART`, `SUBMIT_QUIZ`).
- Never hardcode a quiz instance -- always go through `generateQuiz.ts`. Content pools in `contentPools.ts` are the only place question/answer text should be edited by hand.
- Keep the three answer pools (Part A, B1, B2) strictly separate -- never sample a distractor from the wrong pool, even though the `AnswerOption` shape is identical across all three.
- Always render exactly 3 options per part -- don't write logic that assumes a variable number of options.
- The Part B template used for a question (B1 vs B2) is an independent random choice made at generation time -- it must NOT be tied to the audio item, the correct answer, or which answer the user actually selects in Part A.
- Audio playback state (playing/paused/replay count) belongs in `AudioPlayer`, not in the quiz reducer -- the reducer only needs to know an answer was selected, not the playback status.
- Use TypeScript interfaces for all props -- no `any`.
- File naming: `PascalCase.tsx` for components, `camelCase.ts` for utilities.

## Commands

- `npm run dev` -- start local dev server
- `npm run build` -- production build
- `npm run lint` -- run ESLint
- `npm run typecheck` -- run TypeScript checks (if configured separately)
- `npm test` -- run the test suite once (Vitest)
- `npm run test:watch` -- run the test suite in watch mode, for local dev

Run lint, typecheck, and the test suite before considering a task complete.

## What NOT to do

- Don't introduce Redux, Zustand, or other state libraries -- this app's state is simple enough for `useReducer`.
- Don't switch to the Pages Router -- this project uses App Router only.
- Don't add new dependencies without flagging it first -- check `package.json` before assuming a library is available, especially for audio (native `<audio>` should cover this) or randomization (native `Math.random` / a small shuffle helper is enough).
- Don't autoplay audio automatically -- most browsers block it, and it's poor UX. Require a play button click; audio can be replayed anytime.
- Don't hardcode question/option text into components -- it belongs in `lib/contentPools.ts`, and quiz instances belong in `lib/generateQuiz.ts`.
- Don't tie Part B's template selection (B1 vs B2) to the audio item or the user's Part A answer -- it's an independent 50/50 random choice made fresh for each question.
- Don't leave the `{mode}` placeholder unsubstituted, and don't substitute the wrong value -- it must always come from Part A's *correct* mode, never the user's selected answer (even if wrong).
- Don't allow backward navigation once a part has been answered -- the quiz is forward-only.

## Testing

- **Vitest** is the test runner -- lightweight, no config needed beyond what's already in the repo, and handles plain TypeScript files without extra transform setup.
- Test files are colocated with the code they test (`lib/generateQuiz.test.ts` next to `lib/generateQuiz.ts`, etc.), not in a separate top-level test directory.
- Currently covered: `lib/generateQuiz.ts` and `lib/quizReducer.ts` -- both pure, framework-free functions, so no React rendering or DOM environment is needed for them.
- `generateQuiz.ts` is random per call, so its tests run `generateQuiz` 100 times per invariant in a loop rather than asserting on a single call -- a single run passing could just be luck.
- No component/UI tests yet (nothing using React Testing Library or a DOM environment like `jsdom`). If that's wanted later, it'll need `@testing-library/react` plus a DOM environment added to the Vitest config -- flag it as a new dependency first, per "What NOT to do" below.

## Working with me

- I'm a returning developer -- 6.5 years of professional experience, but 2 years out of
  the industry, and I'm using this project to get back into coding and rebuild confidence.
- My prior experience was mostly **feature work inside existing codebases**, not
  greenfield projects -- so I'm less used to the "start from nothing and make architecture
  decisions" side of things. Please don't assume I've done a lot of that.
- I haven't used React in about **4.5 years**, so treat me as rusty rather than a total
  beginner -- I know core concepts (components, props, state) but recent patterns/hooks
  idioms may be unfamiliar or have changed since I last used them.
- This is my **first time using an AI coding assistant** at all, so I'd rather over-explain
  than under-explain early on.
- My goal isn't just a working quiz app -- it's **understanding**. Prioritize explaining
  *why* over just doing.

### How to work with me on this project

- Before writing code for a new piece of functionality, briefly explain the approach and
  why it's a good fit, in plain language -- a sentence or two is often enough, more for
  genuinely non-obvious decisions (like the quiz generation logic).
- When you use a React pattern or hook I might not have used before (or that's newer than
  ~4.5 years old), flag it briefly rather than assuming it's familiar.
- If there's more than one reasonable way to do something, say so and give a short reason
  for the one you picked -- I want to build judgment, not just receive answers.
- Prefer smaller, reviewable steps over one large code dump, especially early on -- I'd
  rather understand each piece as we go than have a lot to absorb at once.
- It's fine to ask me what I already know before over- or under-explaining something.
