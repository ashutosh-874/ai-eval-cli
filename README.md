# ai-eval-cli

A terminal app that sends your question to three LLMs in parallel (OpenAI, Gemini, Claude), then has a fourth model (Claude Opus 4.8) rank all three answers and synthesize a refined final answer — not just pick one.

![ai-eval-cli screenshot](docs/screenshot.png)

## How it works

1. You type a question in the terminal UI.
2. `getCandidateAnswers` calls OpenAI, Gemini, and Claude concurrently. All three answers render side-by-side as soon as they're ready — the UI doesn't wait on the judge.
3. `judge` sends all three answers back to Claude, which ranks them and writes a synthesized final answer combining their strongest parts.
4. Rankings + reasoning + the final answer are shown, with markdown (bold, lists) rendered to the terminal via `marked` + `marked-terminal`.
5. You can ask another question or exit from the same session.

## Setup

**Requirements:** Node.js, [pnpm](https://pnpm.io) (`^11.6.0` — see `devEngines` in `package.json`).

```bash
pnpm install
cp .env.example .env
```

Fill in `.env` with your API keys:

| Variable | Used for |
|---|---|
| `OPENAI_API_KEY` | OpenAI candidate answer |
| `GOOGLE_GENERATIVE_AI_API_KEY` | Gemini candidate answer |
| `ANTHROPIC_API_KEY` | Claude candidate answer + the judge call |

`.env` is gitignored — never commit it.

## Run

```bash
pnpm run dev     # run directly with tsx (no build step)
```

or build and run the compiled output:

```bash
pnpm run build
pnpm run start
```

## Configuration

**Models** — override any default via env var (see `src/models.ts`):

```bash
OPENAI_MODEL=gpt-4o-mini      # default
GEMINI_MODEL=gemini-2.5-flash # default
CLAUDE_MODEL=claude-opus-4-8  # default, also used as the candidate
JUDGE_MODEL=claude-opus-4-8   # default judge model
```

**Cost guardrails** (`src/config.ts`) — this is a test project, so both the question length and the output size of every LLM call are capped:

```ts
MAX_QUESTION_CHARS = 300           // input is hard-truncated in the UI
CANDIDATE_MAX_OUTPUT_TOKENS = 512  // per candidate call
JUDGE_MAX_OUTPUT_TOKENS = 512      // judge call
```

## Project structure

```
src/
  types.ts               Candidate / CandidateAnswer interfaces shared by every provider
  models.ts               Provider + judge model instances (via @ai-sdk/*)
  config.ts                Guardrail constants
  getCandidateAnswers.ts    Calls all 3 candidate models in parallel
  judge.ts                  Ranks candidates and produces the synthesized final answer
  ui/
    App.tsx                 Ink terminal UI (question → candidates → judging → results)
    markdown.ts              Markdown → ANSI rendering helper
  index.tsx                  Entry point (renders the Ink app)
```

Adding a 4th candidate provider only requires a one-line addition to `models.ts` — the rest of the pipeline is provider-agnostic.

## Notes

- Uses the [Vercel AI SDK](https://sdk.vercel.ai) (`ai` + `@ai-sdk/openai` / `@ai-sdk/google` / `@ai-sdk/anthropic`) so all three providers are called through the same interface.
- Markdown rendering is pinned to `marked@^11` + `marked-terminal@^6` — `marked-terminal@7` has a regression where bold/italic inside list items isn't rendered. Don't upgrade past `marked-terminal@6` without re-checking that.
