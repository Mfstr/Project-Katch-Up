# AI Usage & Verification Log

**Project Name:** Project Katch-Up  
**Team Name:** Squadra Pomodoro  
**Team Lead:** Dylan (`@Dylan`)

---

## Overview & AI Policy Compliance Statement

This repository utilizes Generative AI tools (e.g., Gemini, ChatGPT, Claude, GitHub Copilot) in compliance with course AI guidelines. AI tools are used for code scaffolding, SQL migration generation, test suite generation, and documentation drafting. All AI-generated code is reviewed, refactored for Object-Oriented Programming (OOP) design standards, and verified via automated test suites prior to PR approval.

---

## Entry 1: Prototype 4 — Playwright App E2E Smoke & Player Toggle Test

- **Date:** Nov. 25th, 2026
- **Team Member:** Ashdon Kice (`@materialsteam13`)
- **Tool Used:** Gemini
- **Associated Git Issue:** Closes `#175` (Task 7.1: E2E Testing)
- **Associated Feature Branch:** `test/e2e-updates`

### Exact Prompt Submitted:

> "I've been updating the e2e tests for new features and buttons. I want to update app.spec.js to load the homepage, mount the dashboard, and check the spotify button for its swap with youtube. Here is what is currently in app.spec.js: *provided previous app.spec.js and SmartFocusUI.jsx"

### AI Output Summary & Code Generated:

- Generated an updated `app.spec.js` using a shared `beforeEach` hook that injects mock `authToken` and `refreshToken` values into `localStorage` and intercepts `/api/**` calls via `page.route` (`/api/timer/status`, `/api/timer/insights`, `/api/timer/sessions`, `/api/tasks`, `/api/calendars`).
- Preserved the root page title smoke test and added E2E tests for authenticated `/dashboard` mounting (`.smart-focus-ui`) and mutual exclusion between `.settings-spotify-trigger` (`.dashboard-spotify-music`) and `.settings-youtube-trigger` (`.dashboard-youtube-music`).

### Human Review, Refactoring & Modifications Made:

- **Test Architecture:** Centralized auth token injection and API route mocking in `test.beforeEach` to prevent unauthenticated `401` redirects during dashboard navigation.
- **UI & State Coverage:** Added explicit assertions verifying that only one focus player renders at a time when switching between Spotify and YouTube controls.

### Verification & Testing Method:

- `npm run test:e2e`

---

## Entry 2: Prototype 4 — k6 Ramp Load Test Parameterization

- **Date:** December 1, 2026
- **Team Member:** Ashdon Kice (`@materialsteam13`)
- **Tool Used:** Gemini
- **Associated Git Issue:** Closes `#175` (Task 7.1: E2E testing)
- **Associated Feature Branch:** `test/e2e-updates`

### Exact Prompt Submitted:

> "I'm checking back on my k6 load testing now that we have a live site to visit https://project-katch-up.vercel.app/dashboard 

With this in mind, should I update these tests? Here is current outputs:
npm run test:load:spike

> project-katch-up@1.0.0 test:load:spike
> k6 run backend/tests/load-tests/spike-test.js


          /\      |‾‾| /‾‾/   /‾‾/   
     /\  /  \     |  |/  /   /  /    
    /  \/    \    |     (   /   ‾‾\  
   /          \   |  |\  \ |  (‾)  | 
  / __________ \  |__| \__\ \_____/ .io

     execution: local
        script: backend/tests/load-tests/spike-test.js
        output: -

     scenarios: (100.00%) 1 scenario, 200 max VUs, 1m7s max duration (incl. graceful stop):
- default: Up to 200 looping VUs for 37s over 5 stages (gracefulRampDown: 30s, gracefulStop: 30s)


     data_received..............: 8.0 MB  216 kB/s
     data_sent..................: 686 kB  19 kB/s
     http_req_blocked...........: avg=116.18µs min=1.16µs   med=3.45µs   max=93.31ms  p(90)=5.96µs   p(95)=10.06µs 
     http_req_connecting........: avg=109.67µs min=0s       med=0s       max=92.83ms  p(90)=0s       p(95)=0s      
   ✓ http_req_duration..........: avg=1.09ms   min=281.96µs med=923.19µs max=11.2ms   p(90)=1.65ms   p(95)=2ms     
     http_req_failed............: 100.00% ✓ 7710       ✗ 0    
     http_req_receiving.........: avg=59.15µs  min=20.42µs  med=53.61µs  max=814.49µs p(90)=84.83µs  p(95)=103.47µs
     http_req_sending...........: avg=16.38µs  min=4.18µs   med=11.18µs  max=1.67ms   p(90)=27.5µs   p(95)=37.25µs 
     http_req_tls_handshaking...: avg=0s       min=0s       med=0s       max=0s       p(90)=0s       p(95)=0s      
     http_req_waiting...........: avg=1.01ms   min=241.73µs med=843.3µs  max=11.1ms   p(90)=1.57ms   p(95)=1.93ms  
     http_reqs..................: 7710    207.642696/s
     iteration_duration.........: avg=501.71ms min=500.36ms med=501.51ms max=604.43ms p(90)=502.21ms p(95)=502.63ms
     iterations.................: 7710    207.642696/s
     vus........................: 1       min=1        max=200
     vus_max....................: 200     min=200      max=200


running (0m37.1s), 000/200 VUs, 7710 complete and 0 interrupted iterations
default ✓ [======================================] 000/200 VUs  37s

npm run test:load:ramp

> project-katch-up@1.0.0 test:load:ramp
> k6 run backend/tests/load-tests/ramp-test.js


          /\      |‾‾| /‾‾/   /‾‾/   
     /\  /  \     |  |/  /   /  /    
    /  \/    \    |     (   /   ‾‾\  
   /          \   |  |\  \ |  (‾)  | 
  / __________ \  |__| \__\ \_____/ .io

     execution: local
        script: backend/tests/load-tests/ramp-test.js
        output: -

     scenarios: (100.00%) 1 scenario, 100 max VUs, 1m40s max duration (incl. graceful stop):
- default: Up to 100 looping VUs for 1m10s over 4 stages (gracefulRampDown: 30s, gracefulStop: 30s)


     ✗ status is 200 or 401
      ↳  12% — ✓ 600 / ✗ 4236

     checks.....................: 12.40%  ✓ 600       ✗ 4236 
     data_received..............: 5.0 MB  71 kB/s
     data_sent..................: 585 kB  8.3 kB/s
     http_req_blocked...........: avg=25.95µs min=1.34µs   med=3.37µs  max=84.02ms  p(90)=5.79µs  p(95)=7.9µs  
     http_req_connecting........: avg=20.65µs min=0s       med=0s      max=83.94ms  p(90)=0s      p(95)=0s     
   ✓ http_req_duration..........: avg=1.41ms  min=297.32µs med=1.02ms  max=71.94ms  p(90)=1.9ms   p(95)=2.46ms 
     http_req_failed............: 100.00% ✓ 4836      ✗ 0    
     http_req_receiving.........: avg=56.55µs min=20.95µs  med=51.77µs max=1.08ms   p(90)=82.33µs p(95)=96.35µs
     http_req_sending...........: avg=18.15µs min=4.43µs   med=12.28µs max=817.81µs p(90)=34.58µs p(95)=42.57µs
     http_req_tls_handshaking...: avg=0s      min=0s       med=0s      max=0s       p(90)=0s      p(95)=0s     
     http_req_waiting...........: avg=1.34ms  min=255.94µs med=933.6µs max=71.86ms  p(90)=1.83ms  p(95)=2.39ms 
     http_reqs..................: 4836    68.447055/s
     iteration_duration.........: avg=1s      min=1s       med=1s      max=1.08s    p(90)=1s      p(95)=1s     
     iterations.................: 4836    68.447055/s
     vus........................: 5       min=2       max=100
     vus_max....................: 100     min=100     max=100


running (1m10.7s), 000/100 VUs, 4836 complete and 0 interrupted iterations
default ✓ [======================================] 000/100 VUs  1m10s"

### AI Output Summary & Code Generated:

- Updated `backend/tests/load-tests/ramp-test.js` to read `BASE_URL` (defaulting to `http://localhost:5050`, stripping trailing slashes) and `TARGET_PATH` (defaulting to `/api/tasks`) from `__ENV`.
- Explained why `http_req_failed` flags `401`/`429` responses in k6 and recommended keeping full ramp VUs off the live Vercel deployment.

### Human Review, Refactoring & Modifications Made:

- **Configuration & Flexibility:** Replaced the hardcoded `BASE_URL` with environment variable overrides (`__ENV.BASE_URL` and `__ENV.TARGET_PATH`) while preserving a safe local default.
- **Operational Safety:** Separated backend API load testing from client-side `/dashboard` checks on Vercel to avoid unintended load or rate-limit noise.

### Verification & Testing Method:

- `npm run test:load:ramp`

---

## Entry 3: Prototype 4 — k6 Spike Load Test Parameterization

- **Date:** December 1, 2026
- **Team Member:** Ashdon Kice (`@materialsteam13`)
- **Tool Used:** Gemini
- **Associated Git Issue:** Closes `#175` (Task 7.1: E2E testing)
- **Associated Feature Branch:** `test/e2e-updates`

### Exact Prompt Submitted:

> "With the previous update in mind should we update spike test?
> import http from 'k6/http';
> import { sleep } from 'k6';
>
> export const options = {
>   stages: [
>     { duration: '5s', target: 10 },    // Low baseline traffic
>     { duration: '2s', target: 200 },   // INSTANT SPIKE to 200 users in 2 seconds!
>     { duration: '15s', target: 200 },  // Hold the massive spike
>     { duration: '5s', target: 10 },    // Drop back down instantly
>     { duration: '10s', target: 0 },    // Recovery phase
>   ],
>   thresholds: {
>     http_req_duration: ['p(95)<1000'], // Allow slightly higher latency during a spike
>   },
> };
>
> const BASE_URL = 'http://localhost:5050';
>
> export default function () {
>   http.get(`${BASE_URL}/api/tasks`);
>   sleep(0.5);
> }"

### AI Output Summary & Code Generated:

- Updated `backend/tests/load-tests/spike-test.js` to support `__ENV.BASE_URL` and `__ENV.TARGET_PATH` with defaults `http://localhost:5050` and `/api/tasks`.
- Added JSON `Content-Type` headers and a `check()` asserting `status is 200 or 401` across the 200-VU spike stages.

### Human Review, Refactoring & Modifications Made:

- **Configuration & Consistency:** Aligned `spike-test.js` environment variable handling and request headers with `ramp-test.js`.
- **Assertion Coverage:** Added status checks to detect whether responses match expected statuses (`200` or `401`) rather than silently ignoring non-2xx/401 responses.

### Verification & Testing Method:

- `npm run test:load:spike`

---

## Entry 4: Prototype 4 — k6 HTTP Status Code Counter & Diagnostics

- **Date:** December 1, 2026
- **Team Member:** Ashdon Kice (`@materialsteam13`)
- **Tool Used:** Gemini
- **Associated Git Issue:** Closes `#175` (Task 7.1: E2E testing)
- **Associated Feature Branch:** `test/e2e-updates`

### Exact Prompt Submitted:

> "How do I add the code to see what error code it is?"

### AI Output Summary & Code Generated:

- Added a k6 `Counter` metric (`http_status_codes`) tagged by `String(res.status)` and a per-VU `Set` (`seenStatuses`) to log the first occurrence and response body of unexpected status codes (`res.status !== 200 && res.status !== 401`).
- Explained how `http_status_codes` tallies status counts in the end-of-run summary without flooding console output.

### Human Review, Refactoring & Modifications Made:

- **Observability & Diagnostics:** Added tagged status counters and deduplicated console logging to pinpoint `429 Too Many Requests` responses from `express-rate-limit`.
- **Noise Reduction:** Tracked seen status codes per VU so diagnostic messages stay readable across thousands of iterations.

### Verification & Testing Method:

- `npm run test:load:spike`

---

## Entry 5: Prototype 4 — Test Suite Guide Documentation (`tests/TestCommandsREADME.md`)

- **Date:** December 3, 2026
- **Team Member:** Ashdon Kice (`@materialsteam13`)
- **Tool Used:** Gemini
- **Associated Git Issue:** Closes `#175` (Task 7.1: E2E testing)
- **Associated Feature Branch:** `test/e2e-updates`

### Exact Prompt Submitted:

> "Okay, I want to add a read me file under tests that documents all the different test commands I have and what they check, can you write that for me and give it to me in a copy/paste format"

### AI Output Summary & Code Generated:

- Produced a complete `tests/README.md` inside a single outer markdown code block covering Jest unit/integration tests, `npm run test -- --coverage`, Playwright specs (`app.spec.js`, `auth.spec.js`, `tasks.spec.js`, `timer.spec.js`), and k6 ramp/spike load tests (`429` rate-limiting notes and production Vercel guidance).

### Human Review, Refactoring & Modifications Made:

- **Documentation Structure:** Consolidated the command table, spec descriptions, coverage report details, and k6 operational notes into a single copy/paste markdown block.
- **Formatting Integrity:** Used four-backtick outer fencing so inner bash code blocks copy cleanly without premature fence termination.

### Verification & Testing Method:

- `npm run test -- --coverage`

# Entry 6: Prototype 4 — Project Scaffolding & Initial Tasks Planning

- **Date:** December 3, 2026
- **Team Member:** Ashdon Kice (`@materialsteam13`)
- **Tool Used:** Gemini
- **Associated Git Issue:** Closes `#175` (Task 7.1: E2E testing)
- **Associated Feature Branch:** `test/e2e-updates`

### Exact Prompt Submitted:

> "Following this format make me any entries from our conversation in this chat from the last week over what all I've edited: *pasted template*"

### AI Output Summary & Code Generated:

A very janky and messy version of this document, with partial Exact Prompts and not understanding how counting works.

### Human Review, Refactoring & Modifications Made:

- **Scope Refinement:** Updated text for complete entries
- **Rubric Calibration:** Edit and change all dates to not be Dec. 3.
- **Template Standardization:** Replaced generic AI log format with the official log schema.

### Verification & Testing Method:

- Read through every section and made sure it matched up well with what I actually asked and actually got.

---