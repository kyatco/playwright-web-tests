# Web Tests

[![Web Tests](https://github.com/kyatco/playwright-web-tests/actions/workflows/tests.yml/badge.svg)](https://github.com/kyatco/playwright-web-tests/actions/workflows/tests.yml)

UI automation for the [Toolshop](https://practicesoftwaretesting.com) demo store, using Playwright, TypeScript,
the Page Object Model, and BDD with playwright-bdd.

| Suite | Style | Tests |
|---|---|---|
| `web` | Code-first specs (`specs/`) | 17 |
| `web-bdd` | Gherkin features (`features/`) | 13 scenarios |

## Run

```bash
npm install
npx playwright install chromium
npm test               # specs + BDD
npm run test:smoke     # @smoke only
npm run test:ui        # Playwright UI mode
npm run test:bug       # with injected defects (see below)
npm run report         # open the HTML report
```

| Command | What it does |
|---|---|
| `npm run test:specs` / `test:bdd` | One style only |
| `npm run bdd:gen` | Convert `features/*.feature` → specs in `.features-gen/` |
| `npm run bdd:steps` | List every available step |
| `npm run typecheck` | TypeScript check |
| `TARGET=local npm test` / `WEB_URL=... npm test` | Point at another environment |

Docker: `docker compose run --rm tests --grep @smoke`

## CI (GitHub Actions)

`.github/workflows/tests.yml` runs on every push, every pull request, nightly, and on demand (**Actions → Web tests →
Run workflow**, with tag and "inject bug" options). It runs the same Docker container as local runs, then:
- writes a pass/fail table (failures and known-issue skips) to the run page
- uploads the HTML report and `test-results/` (JUnit, JSON, `summary.json`) as artifacts
- publishes the latest main/nightly report to GitHub Pages: https://kyatco.github.io/playwright-web-tests/

## Layout

```
features/        *.feature: Gherkin scenarios (edit these)
steps/           step definitions → call the page objects
specs/           code-first Playwright specs
pages/           Page Object Model (stable data-test locators)
support/         fixtures, fault injection, API client for test-data setup
config/env.ts    environment switching (TARGET, WEB_URL, INJECT_BUG)
data/            demo users, address, known-issue handling
```

## Highlights

- **Page Object Model** with a shared `BasePage`
- **Custom fixtures**: page objects, an API client, and `loggedIn`, which signs in through the API and injects the token, so UI tests skip the login screen
- **UI ↔ API consistency**: web search results must match the API
- **BDD**: Background, Scenario Outline + Examples, tags, reusing the same page objects
- **Reports**: HTML, JUnit, and JSON, plus trace, screenshot, and video on failure

## "Inject a bug" (`INJECT_BUG=true`)

`support/faults.ts` intercepts the browser's API calls and corrupts specific responses, an in-process version of
service virtualization (like WireMock). The tests don't change; they should catch each defect:

| Injected defect | Caught by |
|---|---|
| Product detail price +10% | product details test |
| Search returns a non-matching product | search tests (spec + BDD), UI ↔ API check |
| Product list order broken | sort tests (spec + BDD) |

> `support/ToolshopApi.ts` and `support/schemas.ts` are intentionally a small copy of the API client from
> [playwright-api-tests](../playwright-api-tests), so this repo has no dependency on the other one.

## Related repositories

- **qa-portfolio-site**: the portfolio and Automation Lab that runs this suite
- **playwright-api-tests**: REST API suite
- **maestro-mobile-tests**: native Android suite
