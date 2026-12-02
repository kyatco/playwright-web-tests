import { createBdd, test as bddBase } from 'playwright-bdd';
import { webFixtures, type WebFixtures } from '../support/fixtures';

/** Per-scenario state shared between steps (the Cucumber "world"). */
export type ScenarioContext = {
  listPrice?: number;
};

// Same page objects and "inject a bug" behavior as the spec tests, on playwright-bdd's base test.
export const test = bddBase.extend<WebFixtures & { ctx: ScenarioContext }>({
  ...webFixtures,
  ctx: async ({}, use) => use({}),
});

export const { Given, When, Then } = createBdd(test);
