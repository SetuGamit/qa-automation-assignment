# Bug Report 1: Checkout Last Name Input Overwrites First Name (`problem_user`)

## Summary
When logged in as `problem_user`, entering text into the **Last Name** field on **Checkout: Your Information** overwrites the **First Name** input instead and leaves **Last Name** empty, making it impossible to proceed to Checkout Overview or complete an order.

## Environment
- **Application**: https://www.saucedemo.com
- **User Account**: `problem_user`
- **Browser**: Chromium (Playwright Desktop Chrome, `1280x800`)

## Reproduction Steps
1. Navigate to `https://www.saucedemo.com/`.
2. Log in with username `problem_user` and password `secret_sauce`.
3. Click **Add to cart** on **Sauce Labs Backpack**.
4. Open the shopping cart (`/cart.html`) and click **Checkout**.
5. On `/checkout-step-one.html`, enter:
   - First Name: `Alex`
   - Last Name: `Morgan`
   - Zip/Postal Code: `94105`
6. Click **Continue**.

## Expected Behaviour
- First Name retains `Alex`, Last Name retains `Morgan`, and Postal Code retains `94105`.
- Clicking **Continue** navigates to `/checkout-step-two.html` (**Checkout: Overview**).

## Actual Behaviour
- Typing `Morgan` into **Last Name** overwrites **First Name** with `Morgan`, leaving **Last Name** empty (`""`).
- Clicking **Continue** fails validation with `Error: Last Name is required`, permanently blocking order completion.

## Severity
**High (Blocker)** — Completely prevents affected users from completing checkout and placing an order (direct revenue-blocking defect with no UI workaround).

## Evidence
- Screenshot: [problem-user-checkout-lastname-bug.png](evidence/problem-user-checkout-lastname-bug.png)
- Automated regression test (`test.fail()`): [problem-user-checkout.spec.ts](../../tests/exploratory/problem-user-checkout.spec.ts)
