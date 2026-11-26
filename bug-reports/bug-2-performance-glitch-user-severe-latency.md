# Bug Report 2: Severe UI Latency on Login and Sorting (`performance_glitch_user`)

## Summary
When using `performance_glitch_user`, core navigation and catalog interactions suffer an ~5-second UI delay compared to `standard_user`, causing noticeable application freezes during login and product sorting.

## Environment
- **Application**: https://www.saucedemo.com
- **User Accounts Compared**: `performance_glitch_user` vs `standard_user`
- **Browser**: Chromium (Playwright Desktop Chrome, `1280x800`)

## Reproduction Steps
1. Navigate to `https://www.saucedemo.com/`.
2. Enter username `performance_glitch_user` and password `secret_sauce`.
3. Click **Login** and measure the time until the `Products` inventory page renders.
4. On `/inventory.html`, change the sort dropdown (`product-sort-container`) to **Price (low to high)** (`lohi`) and measure the time until the sorted list renders.
5. Repeat steps 1–4 with `standard_user` as a baseline comparison.

## Expected Behaviour
- Login transition and client-side catalog sorting should complete promptly (comparable to `standard_user`, well under 1 second).

## Actual Behaviour
- Both login and catalog sorting stall for ~5 seconds for `performance_glitch_user`:
  - **Login duration**: `5300 ms` (`performance_glitch_user`) vs `314 ms` (`standard_user`) — ~16.9x slower.
  - **Sort (`lohi`) duration**: `5092 ms` (`performance_glitch_user`) vs `70 ms` (`standard_user`) — ~72.7x slower.

## Severity
**Medium** — Functional flows eventually succeed, so users are not blocked, but multi-second freezes on routine interactions degrade user experience and increase the risk of timeouts or duplicate user clicks.

## Evidence
- Measured timing comparison: [performance-glitch-timings.json](evidence/performance-glitch-timings.json)

## Additional Exploratory Observations (`problem_user`)
During `problem_user` exploration, secondary defects were also observed on the inventory catalog:
- All 6 product cards display the same placeholder image (`/assets/sl-404-Cq1a9k9X.jpg`) — see [problem-user-inventory-images.png](evidence/problem-user-inventory-images.png).
- Clicking **Sauce Labs Backpack** opens `/inventory-item.html?id=5` (**Sauce Labs Fleece Jacket**), sorting by `lohi` leaves prices unsorted (`$29.99, $9.99, $15.99, $49.99, $7.99, $15.99`), and clicking **Remove** on the inventory card does not remove the item.
