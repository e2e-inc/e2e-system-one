import { existsSync } from 'node:fs';
import type { E2EConfig } from 'e2e';
import { web } from '@e2e-dev/web';
import { decisionExecutor, decisionFilter } from '@e2e-dev/decision';
import { gateway } from 'ai';

// e2e loads no .env file itself.
if (existsSync('.env')) process.loadEnvFile('.env');

const port = Number(process.env.APP_PORT ?? 5173);
const url = `http://localhost:${port}`;

// Every model below goes through the Vercel AI Gateway and reads AI_GATEWAY_API_KEY.
// System One: Jev picks every operation and target from the semantic tree; a small text model writes field values.
const jev = gateway.decisionModel('typesafe-ai/jev');
const textModel = gateway('openai/gpt-6-luna-fast');

// Agents don't inherit from each other, so each entry gets the same vocabulary.
const context = 'Tracker is a small issue tracker. The main navigation links to Issues, New issue, Team, and Settings.';

export default {
  agents: {
    // System One (default): a decision model acts and judges. `vision` stays off: the AI Gateway rejects screenshots for decision models.
    default: {
      executor: decisionExecutor({ model: jev, textModel }),
      context,
    },
    // The same executor with both gates on: weaker actions block and weaker verdicts fail as inconclusive.
    // Tune the thresholds with E2E_MIN_PROBABILITY and E2E_MIN_CONFIDENCE.
    gated: {
      executor: decisionExecutor({
        model: jev,
        textModel,
        minProbability: Number(process.env.E2E_MIN_PROBABILITY ?? 0.9),
        minConfidence: Number(process.env.E2E_MIN_CONFIDENCE ?? 0.8),
      }),
      context,
    },
    // The AI Gateway reruns any decision Jev is unsure about on OpenAI's decision model, and bills both.
    escalate: {
      executor: decisionExecutor({
        model: jev,
        textModel,
        providerOptions: {
          gateway: { models: [{ model: 'openai/gpt-6-luna-decisions', when: { confidenceBelow: 0.6 } }] },
        },
      }),
      context,
    },
    // System Two, for comparison: LLM agents that read the page and call tools.
    llm: { model: gateway('openai/gpt-6-luna-fast'), context },
    frontier: { model: gateway('openai/gpt-6-luna'), context },
  },
  // With `--changed-since <ref>`, Jev leaves out the tests the change can't affect. Without it, every test runs.
  filters: [decisionFilter({ model: jev })],
  targets: [
    {
      engine: web(),
      app: {
        url,
        command: {
          executable: 'pnpm',
          args: ['dev', '--port', String(port), '--strictPort'],
          reuseExisting: true,
          log: '.e2e/logs/app.log',
        },
      },
    },
  ],
} satisfies E2EConfig;
