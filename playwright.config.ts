import { defineConfig, devices } from '@playwright/test';
import { defineBddProject } from 'playwright-bdd';
import { env } from './config/env';

const isCI = !!process.env.CI;
const webUse = { ...devices['Desktop Chrome'], baseURL: env.webUrl };

export default defineConfig({
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  // Be polite to the shared public demo app.
  workers: isCI ? 2 : 3,
  timeout: 45_000,
  expect: { timeout: 10_000 },

  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
    ['json', { outputFile: 'test-results/results.json' }],
  ],

  use: {
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  metadata: { suite: 'web', target: env.target, webUrl: env.webUrl, injectBug: env.injectBug },

  projects: [
    // Code-first Playwright specs
    { name: 'web', testDir: 'specs', use: webUse },

    // BDD: features/*.feature → generated specs in .features-gen/ (`npx bddgen`; npm scripts do this)
    {
      ...defineBddProject({
        name: 'web-bdd',
        features: 'features/**/*.feature',
        steps: 'steps/**/*.ts',
      }),
      use: webUse,
    },
  ],
});
