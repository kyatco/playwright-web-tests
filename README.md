# Web Tests

[![Web Tests](https://github.com/kyatco/playwright-web-tests/actions/workflows/tests.yml/badge.svg)](https://github.com/kyatco/playwright-web-tests/actions/workflows/tests.yml)

UI automation for [SauceDemo](https://www.saucedemo.com), Sauce Labs' practice store, using Playwright,
TypeScript, the Page Object Model, and BDD with playwright-bdd.

| Suite | Style | Tests |
|---|---|---|
| `web` | Code-first specs (`specs/`) | 22 |
| `web-bdd` | Gherkin features (`features/`) | 18 scenarios |

Covered: sign-in (valid, locked-out, wrong or empty credentials, logout, protected pages), product list (sorting,
details, images), cart (add, remove, persistence), checkout (full purchase with tax and total checks, required fields).

## Run

```bash
npm install
npx playwright install chromium
npm test               # specs + BDD
npm run test:smoke     # @smoke only
npm run test:ui        # Playwright UI mode
npm run test:bug       # "inject a bug" (see below)
npm run report         # open the HTML report
```

| Command | What it does |
|---|---|
| `npm run test:specs` / `test:bdd` | One style only |
| `npm run bdd:gen` | Convert `features/*.feature` → specs in `.features-gen/` |
| `npm run bdd:steps` | List every available step |
| `npm run typecheck` | TypeScript check |
| `WEB_URL=... npm test` | Point at another copy of the app |

Docker: `docker compose run --rm tests --grep @smoke`

## Editing feature files

Edit the `.feature` files only. The generated specs in `.features-gen/` are rebuilt by `bddgen`, which every
npm test script, the Docker image, and CI run first, so your change is always picked up:

```bash
npm run test:bdd       # regenerates from features/, then runs
npm run bdd:steps      # list the sentences you can use
```

- **Playwright UI mode** (`npm run test:ui`) generates once at start. After editing a feature, run
  `npm run bdd:gen` in another terminal, and UI mode picks up the regenerated file.
- If a sentence has no step yet, `bddgen` prints a ready-to-paste stub to add in `steps/web.steps.ts`.
- Scenario Outline titles must be unique per example. Include a distinguishing column in the title
  (e.g. `Sign-in is rejected: <case>`), or Playwright reports duplicate test names.

## CI (GitHub Actions)

`.github/workflows/tests.yml` runs on every push, every pull request, nightly, and on demand (**Actions → Web tests →
Run workflow**, with tag and "inject bug" options). It runs the same Docker container as local runs, then:
- writes a pass/fail table to the run page
- uploads the HTML report and `test-results/` (JUnit, JSON, `summary.json`) as artifacts
- publishes the run's report to GitHub Pages (including "inject a bug" Lab runs): https://kyatco.github.io/playwright-web-tests/

## Layout

```
features/        *.feature: Gherkin scenarios (edit these)
steps/           step definitions → call the page objects
specs/           code-first Playwright specs
pages/           Page Object Model (stable data-test locators)
support/         fixtures (page objects, cookie sign-in, inject-a-bug user)
config/env.ts    WEB_URL, INJECT_BUG
data/            demo users, customer details, tax rate
scripts/         CI summary (run page table + summary.json)
```

## Highlights

- **Page Object Model** with a shared `BasePage`; page transitions wait for page-specific elements (no sleeps)
- **Fast sign-in fixture**: `loggedIn` sets SauceDemo's session cookie, so most tests skip the login form; login itself is covered by its own tests
- **Data-driven**: invalid logins, sort orders, and checkout validation as parameterized specs and Scenario Outlines
- **Business-rule checks**: item total = sum of prices, tax = 8%, total = item total + tax
- **BDD** reusing the same page objects: Background, Scenario Outline + Examples, Data Tables, tags
- **Stability**: verified with `--repeat-each=5` (110/110 passing locally)
- **Reports**: HTML, JUnit, and JSON, plus trace, screenshot, and video on failure

## "Inject a bug" (`INJECT_BUG=true`)

SauceDemo ships a built-in **`problem_user`** whose store has real defects. With `INJECT_BUG=true` the tests sign in
as that user instead of `standard_user`. The tests don't change; they catch the defects:

| Defect in problem_user's store | Caught by |
|---|---|
| All products show the same image | unique image test (spec + BDD) |
| Sorting doesn't work | 3 sort tests (spec + BDD) |
| Product page shows a different product | product details test (spec + BDD) |
| Checkout form drops typed values | full checkout + required-field tests |

Result: **16 failed / 24 passed**, with screenshots, video, and trace for each failure.

## Related repositories

- **qa-portfolio-site**: the portfolio and Automation Lab that runs this suite
- **playwright-api-tests**: REST API suite
- **maestro-mobile-tests**: native Android suite
