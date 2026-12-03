---
name: add-bdd-scenario
description: Add a new Gherkin scenario to the SauceDemo BDD suite (features/*.feature), reusing existing steps and Page Objects. Use when asked to add or extend a BDD scenario, feature file, or step definition in this repo.
---

# Add a BDD scenario (SauceDemo web)

Follow CLAUDE.md for all conventions. This skill is the step-by-step procedure.

## 1. Understand the request
- Restate the behaviour in one sentence: who, does what, expects what.
- Pick the feature file: `login.feature` (sign-in), `products.feature` (list, sort, details),
  `checkout.feature` (cart, checkout). Only create a new file for a genuinely new area.

## 2. Reuse before you write
- Run `npm run bdd:steps` and read the list of existing steps.
- Write the scenario with existing steps wherever the wording fits. Small rewording of the scenario is better
  than a near-duplicate step.

## 3. Write the scenario
- Tag it `@smoke` (critical happy path, fast) or `@regression` (everything else). Keep the feature-level tags.
- Use `Scenario Outline` + `Examples` when only data changes between cases.
- Business language only: no CSS selectors, URLs or timing in Gherkin.

## 4. Add missing steps (only if needed)
- Add them to `steps/web.steps.ts` under the matching `// ----------` section.
- Import `Given/When/Then` from `./fixtures`. Use fixtures (`inventory`, `cart`, `checkout`, `shopper`, ...);
  never `new SomePage(page)`.
- A step that needs a new locator or action: add it to the Page Object (`byTest()` first), not to the step.
- Values shared between steps go in `ctx` (add the field to `ScenarioContext` in `steps/fixtures.ts`).
- Assertions use web-first `expect(locator)...`. No `waitForTimeout`.

## 5. Verify
```bash
npm run typecheck
npx bddgen && npx playwright test --project=web-bdd -g "<scenario name>"
```
- Prove it can fail: change one expected value in the scenario, run it, confirm it goes red with a clear message,
  then change it back and run again (green).

## 6. Report
- Feature file and scenario name, new or changed steps and Page Object members.
- Commands run and results (pass, the deliberate fail, pass).
- Suggest running the `test-reviewer` agent on the change. Don't commit unless asked; never push.
