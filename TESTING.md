# Automated test plan

Run the unit tests with `npm test` and browser tests with `npm run test:e2e`.
The Playwright configuration starts an isolated client and API on ports 5174
and 5507. Server contact persistence tests use `mongodb-memory-server`; no
local MongoDB service is required.

The application runtime supports Node.js 18 and newer. The selected Vitest
release requires Node.js 20 or newer to run the test suites.

## Results

| Test ID | Coverage | Suite | Result |
| --- | --- | --- | --- |
| T-01 | Portfolio page and hero load | Playwright | PASS |
| T-02 | About, Skills, Projects, and Contact navigation links | Client | PASS |
| T-03 | Desktop/mobile overflow and mobile menu | Playwright | PASS |
| T-04 | Projects render from the API | Playwright | PASS |
| T-05 | Fallback projects remain when fetch fails | Client | PASS |
| T-06 | Health endpoint contract | Server | PASS |
| T-07 | Required contact fields and status messages | Client | PASS |
| T-08 | Invalid contact request returns 400 | Server | PASS |
| T-09 | Valid contact is persisted and returns 201 | Server | PASS |
| T-10 | Contact request without a database returns 503 | Server | PASS |
| T-11 | External GitHub links use the expected URLs | Playwright | PASS |
| T-12 | 3D performance on a real mobile device | Manual | Not run |
| T-13 | MongoDB project seed and protected project CRUD | Server | PASS |
| T-14 | Admin login and contact-message read/delete | Server | PASS |
| T-15 | GitHub metadata cache and rate-limit handling | Server | PASS |
| T-16 | Resend notification does not block contact response | Server | PASS |
| T-17 | Résumé and unverified contact-link placeholders | Client | PASS |
| T-18 | Admin sign-in view fits desktop and mobile | Playwright | PASS |
| T-19 | Supplied portrait loads in the hero and About section | Client/Playwright | PASS |

## T-12 manual mobile-device checklist

Run this checklist on at least one physical iOS or Android device; desktop
emulation does not qualify as a result.

- [ ] Record device model, OS version, and browser.
- [ ] Load the portfolio on a normal mobile connection and confirm the hero
  text remains responsive while the 3D scene loads.
- [ ] Confirm the orb animates smoothly without blocking scrolling or taps.
- [ ] Scroll through all sections and check for frame drops, overheating, or
  unexpected battery drain during a short session.
- [ ] Reload with reduced motion enabled and confirm the scene remains still.
- [ ] If available, test a browser/device without WebGL and confirm the static
  CSS orb is shown.
- [ ] Record any issues and the date tested before marking T-12 as PASS.
