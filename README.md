# QA Automation Engineer — Take-Home Assignment

Playwright + TypeScript automation framework covering SauceDemo UI automation, Restful-Booker API automation, legacy test stabilization, and exploratory testing.

## Project Structure

```text
├── .github/workflows/       # GitHub Actions CI workflow (lint, typecheck, Playwright)
├── bug-reports/             # Task 4 exploratory bug reports and evidence
│   └── evidence/            # Screenshots and timing measurements
├── playwright/.auth/        # Generated storageState auth file (gitignored)
├── src/
│   ├── api/                 # Restful-Booker API client layer
│   ├── data/                # Test data, credentials, and payload factories
│   ├── fixtures/            # Custom Playwright UI and API fixtures
│   ├── pages/               # Page Object Model classes
│   └── utils/               # Currency/tax parsing helpers
└── tests/
    ├── api/                 # Task 2 Booking API CRUD & negative specs
    ├── exploratory/         # Task 4 automated confirmed defect spec (test.fail)
    ├── legacy/              # Task 3 stabilized legacy tests
    ├── setup/               # Authentication setup generating storageState
    └── ui/                  # Task 1 SauceDemo UI specs (@smoke, @regression)
```

## Setup Instructions

1. Install dependencies:
   ```bash
   npm ci
   ```
2. Install Playwright Chromium browser:
   ```bash
   npx playwright install chromium
   ```
3. Optional environment overrides:
   - `SAUCEDEMO_USERNAME` / `SAUCEDEMO_PASSWORD` (defaults to `standard_user` / `secret_sauce`)
   - `BOOKER_USERNAME` / `BOOKER_PASSWORD` (defaults to `admin` / `password123`)

## Commands to Run Tests & Checks

- **Run full suite (all Playwright projects)**: `npm test` (or `npx playwright test`)
- **Run UI tests only**: `npm run test:ui`
- **Run API tests only**: `npm run test:api`
- **Run smoke subset**: `npm run test:smoke` (or `npx playwright test --grep "@smoke"` in PowerShell)
- **Run regression subset**: `npm run test:regression` (or `npx playwright test --grep "@regression"` in PowerShell)
- **Run legacy stress check**: `npx playwright test tests/legacy --repeat-each=10 --workers=4`
- **Run exploratory defect check**: `npx playwright test --project=exploratory`
- **Run linter & typecheck**: `npm run lint` and `npm run typecheck`

## Design Decisions

- **Page Object Model + Custom Fixtures (`src/pages/`, `src/fixtures/ui.fixtures.ts`)**: All UI interactions and selectors are encapsulated in Page Objects (`BasePage`, `LoginPage`, `InventoryPage`, `CartPage`, `CheckoutPage`) and injected cleanly into tests via custom fixtures.
- **`storageState` Authentication Setup (`tests/setup/auth.setup.ts`)**: Logs in once as `standard_user` and persists browser storage state to `playwright/.auth/standard-user.json`. Catalog, sorting, cart, and checkout tests reuse this state for speed while remaining isolated per test context; `tests/ui/login.spec.ts` explicitly resets `storageState` to empty to test unauthenticated login flows.
- **Reliable Locators & Web-First Assertions**: Configured `testIdAttribute: 'data-test'` in `playwright.config.ts` and combined `getByTestId`, `getByRole`, and scoped item filters with auto-retrying web-first assertions (`toHaveText`, `toHaveCount`, `toBeVisible`, `toHaveURL`).
- **API Client Layer & Automatic Cleanup (`src/api/BookingClient.ts`, `src/fixtures/api.fixtures.ts`)**: Wraps Restful-Booker endpoints in a typed client, generates isolated unique payloads per test via `createBookingPayload()`, and tracks created booking IDs in a fixture teardown hook that deletes leftover records after each test.
- **Single-Browser Execution on Public Demos**: UI projects run on Chromium to avoid unnecessary multi-browser traffic against public demo systems.

## Task 2: Unexpected API Behaviour Observed (Restful-Booker)

During live execution against `https://restful-booker.herokuapp.com`, the following notable behaviours were verified:

1. **`DELETE /booking/:id` returns `201 Created`**: Successful deletion responds with HTTP `201` rather than `200` or `204` (subsequent `GET /booking/:id` returns `404`). This aligns with Restful-Booker's documented behaviour rather than a defect.
2. **`POST /auth` with invalid credentials returns `200 OK`**: Instead of `401 Unauthorized`, the endpoint returns HTTP `200` with `{ "reason": "Bad credentials" }` and omits `token`.
3. **`POST /booking` vs `PUT /booking/:id` on incomplete payloads**: `POST /booking` with missing required fields returns `500 Internal Server Error`, whereas `PUT /booking/:id` with missing required fields returns `400 Bad Request`.
4. **`PUT` / `DELETE` on non-existent ID returns `405 Method Not Allowed`**: Calling `GET /booking/999999999` returns `404`, while authenticated `PUT` and `DELETE` on the same non-existent ID return `405`.

## Task 3: Debugging Unreliable Tests (`tests/legacy/legacy.spec.ts`)

### Root Causes & Fixes
1. **`login works`**
   - *What was wrong*: Both `page.fill()` calls were missing `await` (racing with `click('#login-button')`), and the test used a fixed `waitForTimeout(3000)` plus a non-retrying `isVisible()` check.
   - *Fix*: Awaited all fill/click actions, removed the fixed sleep, and asserted URL and page title with web-first assertions (`toHaveURL`, `toHaveText`).
2. **`add item to cart`**
   - *What was wrong*: It incremented a module-level `cartCount` variable shared across tests (breaking under reordering or parallel runs) and relied on a brittle positional XPath (`//div[@class='inventory_list']/div[1]/div[3]/button`).
   - *Fix*: Removed shared mutable state, scoped to the first `inventory-item` card's `Add to cart` button, and asserted `toHaveText('1')` on the cart badge.
3. **`cart has two items`**
   - *What was wrong*: It never navigated to `/cart.html` before querying `.cart_item` and asserted `toBeGreaterThanOrEqual(0)`, which always passes even for an empty cart.
   - *Fix*: Scoped clicks to the first two inventory cards, navigated to `/cart.html`, and asserted `toHaveCount(2)` on cart items.
4. **`sort by price low to high`**
   - *What was wrong*: `expect(prices.length).toBeGreaterThan(0)` only checked that items existed and never verified price ordering, so it passed even if sorting was broken.
   - *Fix*: Parsed currency values into numbers and asserted that the rendered order equals `[...prices].sort((a, b) => a - b)`.

### Repeated Run Verification
Command:
```bash
npx playwright test tests/legacy --repeat-each=10 --workers=4
```
Result: **`40 passed (2.5m)`** across all 4 tests × 10 repetitions with 4 parallel workers.

### Two Practices to Avoid Flaky Tests in Future
1. **Enforce `@typescript-eslint/no-floating-promises` and ban fixed sleeps**: Catch unawaited Playwright promises at lint time and rely exclusively on Playwright's auto-waiting actions and web-first assertions instead of `waitForTimeout`.
2. **Keep every test stateless and make assertions falsifiable**: Never share mutable variables across tests, and always verify the actual invariant (such as exact item count or sorted values) rather than trivial checks like `>= 0` or `length > 0`.

## Task 4: Exploratory Testing Findings

Two distinct reproducible issues were documented during exploratory testing of `problem_user` and `performance_glitch_user`:
1. **Bug 1 (`problem_user`) — Checkout Last Name Input Overwrites First Name (High / Blocker)**: [bug-1-checkout-lastname-overwrites-firstname.md](bug-reports/bug-1-checkout-lastname-overwrites-firstname.md) | Evidence: [problem-user-checkout-lastname-bug.png](bug-reports/evidence/problem-user-checkout-lastname-bug.png) | Automated with `test.fail()` in [problem-user-checkout.spec.ts](tests/exploratory/problem-user-checkout.spec.ts).
2. **Bug 2 (`performance_glitch_user`) — Severe ~5s UI Latency on Login & Sorting (Medium)**: [bug-2-performance-glitch-user-severe-latency.md](bug-reports/bug-2-performance-glitch-user-severe-latency.md) | Evidence: [performance-glitch-timings.json](bug-reports/evidence/performance-glitch-timings.json).

## Known Gaps & Assumptions

- UI tests run against Chromium only (`ui-chromium`) rather than cross-browser matrix by default to avoid generating excessive load on public demo apps; additional browsers can be enabled in `playwright.config.ts`.
- Public demo endpoints (`saucedemo.com` and `restful-booker.herokuapp.com`) require internet access and can reset or rate-limit if abused; tests clean up created API records via fixture teardown.

## AI Assistance Disclosure

AI coding assistance was used to help scaffold the Playwright TypeScript framework, Page Objects, API client, ESLint configuration, and documentation. All code, live UI/API test executions, repeated legacy stress runs, exploratory defect reproduction, and screenshots were executed and verified directly against the live target applications.
