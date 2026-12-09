# AGENTS.md

A Vite + React + TypeScript issue tracker, tested with e2e through a decision model (System One).

- `src/issues/`, `src/team/`, `src/settings/`: one folder per area of the app. State lives in memory.
- `tests/*.e2e.ts`: one file per area.
- `e2e.config.ts`: the agents (`default` is Jev through `@e2e-dev/decision`) and the decision filter.

## Commands

| Task              | Command                                                                   |
| ----------------- | ------------------------------------------------------------------------- |
| Dev server        | `pnpm dev` (port 5173)                                                    |
| All static checks | `pnpm check`                                                              |
| e2e tests         | `pnpm test:e2e`, one test with `pnpm test:e2e tests/<file>.e2e.ts:<line>` |
| Affected tests    | `pnpm test:e2e --changed-since <ref>`                                     |

Every change must pass `pnpm check` and `pnpm test:e2e`.

## e2e tests

Read `npx e2e guide` before writing or running a test. Write `agent.act` goals with values in `params`, and `agent.assert` sentences with the values written out: the decision executor doesn't send an assertion's params to the model.
