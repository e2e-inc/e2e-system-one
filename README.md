# e2e-system-one

A small issue tracker tested end to end with a decision model instead of an LLM agent: [e2e](https://www.npmjs.com/package/e2e) runs every `agent.act` and `agent.assert` through TypeSafe Jev with [`@e2e-dev/decision`](https://e2e.com/docs/decision-models), and leaves out the tests a change can't affect with [`decisionFilter()`](https://e2e.com/docs/filters).

![Tracker's Issues page showing six seeded issues, search and status filters, and navigation to New issue, Team, and Settings](docs/screenshot.png)

## How it works

Tracker is a Vite + React app with four areas, each in its own folder so a change touches one of them:

| Area      | Source                      | Tests                    |
| --------- | --------------------------- | ------------------------ |
| Issues    | `src/issues/issue-list.tsx` | `tests/issues.e2e.ts`    |
| New issue | `src/issues/new-issue.tsx`  | `tests/new-issue.e2e.ts` |
| Team      | `src/team/team.tsx`         | `tests/team.e2e.ts`      |
| Settings  | `src/settings/settings.tsx` | `tests/settings.e2e.ts`  |

State lives in memory, so every test starts from the same seed data.

The tests are plain `agent.act` goals with their values in `params`, checked with locators and `agent.assert`. The default agent in [`e2e.config.ts`](e2e.config.ts) is a decision executor:

- **Jev** (`typesafe-ai/jev`) picks each operation (tap, type, select, check, ...) and then its target from the page's semantic tree, and judges assertions and whether a step is done. It answers with a probability distribution and never writes text.
- **GPT-6 Luna Fast** (`openai/gpt-6-luna-fast`) writes only the values that go into fields.

Both go through the Vercel AI Gateway. `vision` stays off: the Gateway rejects screenshots for decision models.

### Agents

The same tests run on any agent in the config with `--agent`:

| Agent      | Runs on                                                                                                   |
| ---------- | --------------------------------------------------------------------------------------------------------- |
| `default`  | Jev + GPT-6 Luna Fast for field values                                                                    |
| `gated`    | The same, with `minProbability` 0.9 and `minConfidence` 0.8 (`E2E_MIN_PROBABILITY`, `E2E_MIN_CONFIDENCE`) |
| `escalate` | The same, with the Gateway rerunning any decision under 0.6 confidence on `openai/gpt-6-luna-decisions`   |
| `llm`      | An LLM agent on GPT-6 Luna Fast, with tool calls                                                          |
| `frontier` | An LLM agent on GPT-6 Luna                                                                                |

## Getting started

Requires Node.js 24.8+ and pnpm.

```bash
pnpm install
pnpm dev
```

Open [http://localhost:5173](http://localhost:5173). The app needs no keys.

### AI Gateway key

Create a key under [AI Gateway → API keys](https://vercel.com/d?to=%2F%5Bteam%5D%2F%7E%2Fai-gateway%2Fapi-keys&title=AI+Gateway+API+Keys) in the Vercel dashboard, copy `.env.example` to `.env`, and set `AI_GATEWAY_API_KEY`. Jev, the text model, the LLM agents, and the decision filter all read it.

## End-to-end tests

The four test files cover filtering and updating issues ([`tests/issues.e2e.ts`](tests/issues.e2e.ts)), creating an issue and checking title validation ([`tests/new-issue.e2e.ts`](tests/new-issue.e2e.ts)), inviting and removing team members ([`tests/team.e2e.ts`](tests/team.e2e.ts)), and saving preferences ([`tests/settings.e2e.ts`](tests/settings.e2e.ts)). Every test drives the page with an `agent.act` step and checks the result with exact locators, and some add an `agent.assert`.

Install Chromium once (add `--with-deps` on a bare Linux machine), then run the suite. [`e2e.config.ts`](e2e.config.ts) starts the dev server itself (set `APP_PORT` to use a port other than `5173`).

```bash
pnpm exec e2e-web install chromium
pnpm test:e2e
```

Add `--no-cache` to run every step live instead of replaying the [replay cache](https://e2e.com/docs/cache). Run one test with `pnpm test:e2e tests/<file>.e2e.ts:<line>`.

### Compare System One with an LLM agent

```bash
pnpm test:e2e --no-cache                    # Jev
pnpm test:e2e --no-cache --agent llm        # GPT-6 Luna Fast
pnpm test:e2e --no-cache --agent frontier   # GPT-6 Luna
pnpm test:e2e --no-cache --agent gated      # Jev behind the gates
pnpm test:e2e --no-cache --agent escalate   # Jev with a Gateway fallback
```

The summary prints the model calls and tokens of each run, and the cost for the LLM agents. A decision run prints no cost; see what each call cost in the [AI Gateway dashboard](https://vercel.com/d?to=%2F%5Bteam%5D%2F%7E%2Fai-gateway&title=AI+Gateway).

### Run only the affected tests

`decisionFilter()` asks Jev, test by test, whether the change since a git ref can affect it. Commit a change, then preview what it would leave out:

```bash
pnpm exec e2e list --changed-since HEAD~1
pnpm test:e2e --changed-since HEAD~1
```

Without `--changed-since`, every test runs. A change to `e2e.config.ts` or `pnpm-lock.yaml` runs every test, and a test whose file changed always runs. See [Test filters](https://e2e.com/docs/filters) for CI.

### Writing tests for a decision model

- Give the page feedback the model can read. A removed row leaves only an absence, so Team announces "Removed Grace Hopper from the team." in a `role="status"` region; without it, Jev couldn't confirm the step.
- Name an expected error as the goal's outcome (`'Submit the new issue form with the title {title} to see the validation error'`). A decision model reads an error on screen as a failed step.
- Write `agent.assert` with the values in the sentence. `@e2e-dev/decision` 0.3.4 doesn't send an assertion's `params` to the model, so `{placeholders}` reach Jev unfilled.

## Scripts

| Command          | Description                                        |
| ---------------- | -------------------------------------------------- |
| `pnpm dev`       | Start the dev server on port 5173                  |
| `pnpm build`     | Build for production                               |
| `pnpm preview`   | Preview the production build                       |
| `pnpm lint`      | Lint with oxlint                                   |
| `pnpm fmt`       | Format with oxfmt (`pnpm fmt:check` to check only) |
| `pnpm typecheck` | Type-check with tsc                                |
| `pnpm check`     | Run lint, format check, and typecheck              |
| `pnpm test:e2e`  | Run the e2e tests                                  |

<a href="https://e2e.com">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/e2e-logo-white.png">
    <img src="docs/e2e-logo-black.png" alt="e2e" width="160">
  </picture>
</a>
