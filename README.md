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

Docker: `docker compose run --rm tests --grep @smoke` (public site)

### Self-hosted Toolshop (no shared data, no bot check)
```bash
bash scripts/toolshop.sh up          # start + seed (first run downloads ~2.2 GB of images)
TARGET=local npm test                # on the host, or:
docker compose run --rm tests-local  # in the container
bash scripts/toolshop.sh down
```

## CI (GitHub Actions)

`.github/workflows/tests.yml` runs on every push, every pull request, nightly, and on demand (**Actions → Web tests →
Run workflow**, with tag, target, and "inject bug" options). It starts a **self-hosted Toolshop** with Docker
(`toolshop/docker-compose.yml`, from the project's published images) and runs the same test container as local
runs against it. The public site shows a Cloudflare bot check to data-center IPs like GitHub's, so CI uses its own
copy; choose `target: public` to test the live site instead. Then it:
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
toolshop/        docker-compose for the self-hosted app under test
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
