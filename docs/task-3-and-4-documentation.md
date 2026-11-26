# Task 3 & Task 4 — Detailed Theory, Root-Cause Analysis, and Exploratory Bug Reports

---

## Part 1 — Task 3: Debugging Unreliable Tests (`tests/legacy/legacy.spec.ts`)

### Overview & Reported Symptoms

| Test Name | Reported Symptom | Primary Root Causes |
| :--- | :--- | :--- |
| `login works` | Fails intermittently, especially on slow connections | Unawaited `page.fill()` calls, fixed `waitForTimeout(3000)`, non-retrying `isVisible()` check |
| `add item to cart` | Passes when run alone, fails when run with other tests or in a different order | Shared mutable module-level `cartCount` state, brittle positional XPath, non-retrying `textContent()` |
| `cart has two items` | Always passes, even if the cart is empty | Never navigates to `/cart.html`, non-falsifiable assertion `toBeGreaterThanOrEqual(0)`, shared `cartCount` mutation |
| `sort by price low to high` | Passes even if sorting is broken | Assertion only checks `prices.length > 0`, never verifies numeric ascending order |

---

### Test-by-Test Breakdown

#### 1. `login works`
**What is wrong:**  
Both `page.fill()` calls are missing `await`, creating a race condition where `page.click('#login-button')` can execute before credentials finish filling. Additionally, the test uses a hard-coded `waitForTimeout(3000)` and a one-shot `isVisible()` check instead of Playwright's auto-retrying web-first assertions, causing flakiness on slow networks and wasted execution time on fast ones.

**Original Code:**
```ts
test('login works', async ({ page }) => {
  await page.goto('https://www.saucedemo.com');
  page.fill('#user-name', 'standard_user');
  page.fill('#password', 'secret_sauce');
  await page.click('#login-button');
  await page.waitForTimeout(3000);
  expect(await page.locator('.title').isVisible()).toBe(true);
});
```

**Corrected Code:**
```ts
test('login works', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('username').fill(SAUCEDEMO_USERS.standard);
  await page.getByTestId('password').fill(SAUCEDEMO_PASSWORD);
  await page.getByTestId('login-button').click();

  await expect(page).toHaveURL(/\/inventory\.html$/);
  await expect(page.getByTestId('title')).toHaveText('Products');
});
```

---

#### 2. `add item to cart`
**What is wrong:**  
The test increments and asserts against a module-level `cartCount` variable shared across tests, so executing it after `cart has two items` (which sets `cartCount = 2`) or in parallel causes order-dependent failures. It also relies on a brittle positional XPath (`//div[@class='inventory_list']/div[1]/div[3]/button`) and a non-retrying `textContent()` call.

**Original Code:**
```ts
let cartCount = 0;

test('add item to cart', async ({ page }) => {
  await page.goto('https://www.saucedemo.com');
  await page.fill('#user-name', 'standard_user');
  await page.fill('#password', 'secret_sauce');
  await page.click('#login-button');
  await page.click(`//div[@class='inventory_list']/div[1]/div[3]/button`);
  cartCount++;
  const badge = await page.locator('.shopping_cart_badge').textContent();
  expect(badge).toBe(String(cartCount));
});
```

**Corrected Code:**
```ts
test('add item to cart', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('username').fill(SAUCEDEMO_USERS.standard);
  await page.getByTestId('password').fill(SAUCEDEMO_PASSWORD);
  await page.getByTestId('login-button').click();

  await page
    .getByTestId('inventory-item')
    .first()
    .getByRole('button', { name: 'Add to cart' })
    .click();

  await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
});
```

---

#### 3. `cart has two items`
**What is wrong:**  
The test never navigates to the cart page (`/cart.html`) before counting `.cart_item` elements (so `.count()` evaluates to `0` on the inventory page), and its assertion `expect(items).toBeGreaterThanOrEqual(0)` can never fail for any non-negative count. It also mutates the shared `cartCount` variable and clicks un-scoped `.btn_inventory` buttons by index.

**Original Code:**
```ts
test('cart has two items', async ({ page }) => {
  await page.goto('https://www.saucedemo.com');
  await page.fill('#user-name', 'performance_glitch_user');
  await page.fill('#password', 'secret_sauce');
  await page.click('#login-button');
  const buttons = page.locator('button.btn_inventory');
  await buttons.nth(0).click();
  await buttons.nth(1).click();
  cartCount = 2;
  const items = await page.locator('.cart_item').count();
  expect(items).toBeGreaterThanOrEqual(0);
});
```

**Corrected Code:**
```ts
test('cart has two items', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('username').fill(SAUCEDEMO_USERS.performanceGlitch);
  await page.getByTestId('password').fill(SAUCEDEMO_PASSWORD);
  await page.getByTestId('login-button').click();

  const items = page.getByTestId('inventory-item');
  await items.nth(0).getByRole('button', { name: 'Add to cart' }).click();
  await items.nth(1).getByRole('button', { name: 'Add to cart' }).click();

  await expect(page.getByTestId('shopping-cart-badge')).toHaveText('2');

  await page.getByTestId('shopping-cart-link').click();
  await expect(page).toHaveURL(/\/cart\.html$/);
  await expect(page.getByTestId('inventory-item')).toHaveCount(2);
});
```

---

#### 4. `sort by price low to high`
**What is wrong:**  
The test only checks `expect(prices.length).toBeGreaterThan(0)`, which passes even when sorting does nothing or sorts in the wrong order. It never parses the price strings into numbers or verifies that the displayed sequence is sorted ascending.

**Original Code:**
```ts
test('sort by price low to high', async ({ page }) => {
  await page.goto('https://www.saucedemo.com');
  await page.fill('#user-name', 'standard_user');
  await page.fill('#password', 'secret_sauce');
  await page.click('#login-button');
  await page.selectOption('.product_sort_container', 'lohi');
  const prices = await page.locator('.inventory_item_price').allTextContents();
  expect(prices.length).toBeGreaterThan(0);
});
```

**Corrected Code:**
```ts
test('sort by price low to high', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('username').fill(SAUCEDEMO_USERS.standard);
  await page.getByTestId('password').fill(SAUCEDEMO_PASSWORD);
  await page.getByTestId('login-button').click();

  await page.getByTestId('product-sort-container').selectOption('lohi');

  const rawPrices = await page.getByTestId('inventory-item-price').allTextContents();
  expect(rawPrices.length).toBeGreaterThan(0);

  const prices = rawPrices.map(parseCurrency);
  const expectedSortedPrices = [...prices].sort((a, b) => a - b);
  expect(prices).toEqual(expectedSortedPrices);
});
```

---

### Repeated Run Verification

Command executed:
```bash
npx playwright test tests/legacy --repeat-each=10 --workers=4
```

Observed result:
- **40 passed (2.5m)** across all 4 tests × 10 repetitions using 4 parallel workers, with zero intermittent failures.

---

### Two Practices to Prevent These Issues in Future

1. **Enforce `no-floating-promises` in ESLint and ban fixed sleeps (`waitForTimeout`):**  
   Configuring `@typescript-eslint/no-floating-promises` (enabled in `eslint.config.mjs`) catches unawaited Playwright calls at lint/CI time before code is merged, while using Playwright's auto-waiting actions and web-first assertions (`toHaveURL`, `toHaveText`, `toHaveCount`) eliminates arbitrary `waitForTimeout` delays.
2. **Design stateless tests with falsifiable assertions:**  
   Keep every test isolated with zero shared mutable state so tests can run in any order or in parallel, and always assert the exact business invariant (e.g., exact cart item count on the cart page or numeric sort order) rather than tautological checks like `>= 0` or `length > 0`.

---

## Part 2 — Task 4: Exploratory Testing (`problem_user` & `performance_glitch_user`)

### Finding 1: Checkout Last Name Input Overwrites First Name (`problem_user`)

- **Summary:** Typing into the **Last Name** input on **Checkout: Your Information** overwrites the **First Name** field instead and leaves **Last Name** empty, making checkout completion impossible.
- **Reproduction Steps:**
  1. Navigate to `https://www.saucedemo.com/`.
  2. Log in with `problem_user` / `secret_sauce`.
  3. Add **Sauce Labs Backpack** to the cart and open `/cart.html`.
  4. Click **Checkout** to open `/checkout-step-one.html`.
  5. Enter First Name: `Alex`, Last Name: `Morgan`, Zip/Postal Code: `94105`.
  6. Click **Continue**.
- **Expected Behaviour:**  
  First Name retains `Alex`, Last Name retains `Morgan`, Postal Code retains `94105`, and clicking **Continue** advances to `/checkout-step-two.html`.
- **Actual Behaviour:**  
  Typing `Morgan` into **Last Name** replaces **First Name** with `Morgan` and leaves **Last Name** blank (`""`). Clicking **Continue** fails with `Error: Last Name is required`.
- **Severity:** **High (Blocker)** — Completely blocks affected users from completing checkout and placing orders, with no UI workaround.
- **Evidence:**  
  - Screenshot: `bug-reports/evidence/problem-user-checkout-lastname-bug.png`
  - Automated regression test (`test.fail()`): `tests/exploratory/problem-user-checkout.spec.ts`
- **Automation Design Note (`test.fail()`):**  
  `test.fail()` is placed *after* navigating to `/checkout-step-one.html` and filling the customer form. This ensures network or login failures still fail the build rather than producing a false-positive pass, while the known input defect causes the test to pass as an expected failure until the bug is fixed.

---

### Finding 2: Severe ~5-Second UI Latency on Login and Sorting (`performance_glitch_user`)

- **Summary:** Core catalog and authentication actions under `performance_glitch_user` incur an ~5-second synchronous delay compared to `standard_user`.
- **Reproduction Steps:**
  1. Navigate to `https://www.saucedemo.com/`.
  2. Log in as `performance_glitch_user` / `secret_sauce` and measure elapsed time until the `Products` title renders.
  3. On `/inventory.html`, change the sort dropdown to `Price (low to high)` (`lohi`) and measure elapsed time until the sorted catalog renders.
  4. Repeat Steps 1–3 with `standard_user` as a baseline.
- **Expected Behaviour:**  
  Login transition and client-side sorting complete in well under 1 second, matching `standard_user`.
- **Actual Behaviour:**  
  Both actions freeze for ~5 seconds under `performance_glitch_user`:
  - **Login duration:** `5300 ms` (`performance_glitch_user`) vs `314 ms` (`standard_user`) — ~16.9x slower.
  - **Sort (`lohi`) duration:** `5092 ms` (`performance_glitch_user`) vs `70 ms` (`standard_user`) — ~72.7x slower.
- **Severity:** **Medium** — Functional flows still complete rather than hard-failing, but multi-second freezes degrade UX, encourage duplicate clicks, and risk client/automation timeouts.
- **Evidence:**  
  - Timing comparison JSON: `bug-reports/evidence/performance-glitch-timings.json`

---

### Additional Exploratory Observations (`problem_user`)

While exploring `problem_user`, several secondary catalog defects were also observed and confirmed:
- **Broken product images:** All 6 inventory items render the identical placeholder image `/assets/sl-404-Cq1a9k9X.jpg` (`bug-reports/evidence/problem-user-inventory-images.png`).
- **Sorting failure:** Selecting `Price (low to high)` leaves prices unsorted (`$29.99, $9.99, $15.99, $49.99, $7.99, $15.99`).
- **Product detail mismatch:** Clicking **Sauce Labs Backpack** navigates to `/inventory-item.html?id=5` (**Sauce Labs Fleece Jacket**).
- **Non-functional inventory Remove button:** Clicking **Remove** on an added item on `/inventory.html` leaves the button label stuck on `Remove`.
