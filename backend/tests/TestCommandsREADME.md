# Project Katch-Up — Test Suite Guide

This document outlines the automated unit, end-to-end (E2E), and load testing suites for **Project Katch-Up**, along with how to run them and what each suite verifies.

---

## Quick Command Reference

| Command | Suite Type | What It Checks |
| :--- | :--- | :--- |
| `npm test` | Backend Unit / Integration (Jest) | Runs all Jest tests in `backend/tests` using ES modules (`--experimental-vm-modules`). |
| `npm run test -- --coverage` | Jest Code Coverage | Runs the Jest suite and outputs statement, branch, function, and line coverage metrics (`coverage/lcov-report/index.html`). |
| `npm run test:e2e` | End-to-End (Playwright) | Runs headless browser tests across user flows (`app.spec.js`, `auth.spec.js`, `tasks.spec.js`, `timer.spec.js`). |
| `npm run test:e2e:ui` | Playwright Interactive UI | Opens the Playwright visual runner to step through E2E tests and inspect DOM snapshots. |
| `npx playwright test <file>` | Single E2E Spec | Runs one Playwright spec file (e.g., `npx playwright test tasks.spec.js`). |
| `npm run test:load:ramp` | Load Testing — Ramp (k6) | Gradually ramps up to 100 virtual users (VUs) over 70s against `/api/tasks` to test sustained throughput and latency (`p(95) < 500ms`). |
| `npm run test:load:spike` | Load Testing — Spike (k6) | Surges from 10 to 200 VUs in 2s to test burst resilience, rate limiting (`429`), and recovery (`p(95) < 1000ms`). |

---

## 1. Backend Unit & Integration Tests (Jest)

Located in `backend/tests/`.

* **Run all tests:**
  ```bash
  npm test
  ```
* **Run with coverage report:**
  ```bash
  npm run test -- --coverage
  ```
  Generates a summary table comparing **Statements**, **Branches**, **Functions**, and **Lines** covered across backend modules. Detailed HTML highlights are saved to `coverage/lcov-report/index.html`.

---

## 2. End-to-End Browser Tests (Playwright)

Located in the Playwright test directory (`app.spec.js`, `auth.spec.js`, `tasks.spec.js`, `timer.spec.js`).

* **Run the full E2E suite:**
  ```bash
  npm run test:e2e
  ```
* **Run in interactive UI mode:**
  ```bash
  npm run test:e2e:ui
  ```
* **Run a single spec file or specific test:**
  ```bash
  npx playwright test tasks.spec.js
  npx playwright test tasks.spec.js -g "should show completion confirmation"
  ```

### What Each E2E Spec Verifies
* **`app.spec.js`:** Home page title smoke check, authenticated `/dashboard` mounting (`.smart-focus-ui`), and mutual exclusion between the embedded Spotify and YouTube focus players.
* **`auth.spec.js`:** Authentication flows, login/registration handling, and unauthenticated redirect guards.
* **`tasks.spec.js`:** Task list rendering, task creation/editing, and the task completion/cancellation confirmation modal flow.
* **`timer.spec.js`:** Pomodoro timer phase display, countdown controls, and session state transitions.

> **Note:** Dashboard/feature specs inject mock `authToken` values into `localStorage` and intercept `/api/**` routes via `page.route` so tests run deterministically without requiring a live backend.

---

## 3. Load & Performance Tests (k6)

Located in `backend/tests/load-tests/` (`ramp-test.js` and `spike-test.js`). Requires [k6](https://k6.io/) installed locally and a running backend server (defaults to `http://localhost:5050`).

* **Ramp Test (gradual traffic build-up):**
  ```bash
  npm run test:load:ramp
  ```
* **Spike Test (sudden burst traffic):**
  ```bash
  npm run test:load:spike
  ```
* **Target a custom URL or endpoint path:**
  ```bash
  k6 run -e BASE_URL=http://localhost:5050 -e TARGET_PATH=/api/tasks backend/tests/load-tests/ramp-test.js
  ```

### Load Test Notes
* **Rate Limiting (`429`):** Because k6 virtual users share a single client IP during local runs, high-VU bursts will trigger `express-rate-limit` (`429 Too Many Requests`) once the request window cap is reached.
* **Production Caution:** Do not run unthrottled 100–200 VU ramp or spike tests against the live Vercel deployment. For lightweight production availability checks, override VU counts via CLI flags (e.g., `k6 run --vus 1 --duration 5s ...`).