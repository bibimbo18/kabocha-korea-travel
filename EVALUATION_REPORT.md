# Evaluation report

This report compares the supplied original rubric scores with issues and evidence visible in the current project. It does **not** predict a new score. Scores below are the original scores supplied with the task.

## 1. Completeness — original 29/35

- **Issues reviewed:** itinerary and expense behavior needed verification; destination naming lacked a distinct English-name field; route duration and precise address data are not bundled; translation depends on a third party.
- **Changes/evidence:** itinerary persistence, date validation, stop ordering, expense validation/calculation, and restoration helpers are in `src/utils/itinerary.ts` and `src/utils/budgetTracker.ts`; destination name fields are in `src/data/destinations.ts`; rule-based response types and provenance are in `src/utils/travelReply.ts`; focused tests are under `src/__tests__/`.
- **Remaining limitations:** route duration and precise address are intentionally not invented; Google Translate may be blocked; several legacy localStorage stores retain their existing fallback/normalization behavior.
- **Manual verification:** follow planner, expense, map, name, and five-language steps in `TESTING.md`.

## 2. Project scope and scale — original 15/20

- **Issues reviewed:** `HomePage.tsx` (346 lines) and `TripPlanning.tsx` (390 lines) remain the largest UI modules; static data and some styles are centralized.
- **Changes/evidence:** responsibilities are separated across pages, components, data, utilities, shared types, and tests; no arbitrary file split or dependency was added. Current structure is documented in `PROJECT_OVERVIEW.md`.
- **Remaining limitations:** the two large UI modules are candidates for future behavior-preserving extraction. This pass prioritized feature reliability and deployment evidence over a broad rewrite.
- **Manual verification:** review module boundaries and ensure any future extraction preserves URL, localStorage, and UI behavior.

## 3. Deployment — original 5/10

- **Issues reviewed:** static SPA hosting requires nested-route fallback and a supported Node runtime.
- **Changes/evidence:** Vercel `vercel.json`, Netlify `netlify.toml`, `public/_redirects`, Vite `dist/` output, and `.nvmrc` specify the static build/deploy setup. The owner provided the GitHub repository [bibimbo18/kabocha-korea-travel](https://github.com/bibimbo18/kabocha-korea-travel), Vercel as host, `main` as branch, and [the public site](https://kabocha-korea-travel.vercel.app/). On 2026-12-16, public HTTP checks returned 200 for the homepage, planner, destination, service, spot, and primary map assets. The owner reports an iPhone homepage check and direct `/planner` refresh.
- **Remaining limitations:** provider build logs and deployed commit SHA were not inspected. The iPhone check and planner refresh are owner-reported, not independently performed in this session. This evidence does not establish that every feature, route, or device layout has been manually verified.
- **Manual verification:** inspect the Vercel deployment log/commit, repeat nested-route refresh and feature checks on the live site, and record the verified release SHA.

## 4. Security and code quality — original 11/15

- **Issues reviewed:** browser-only data handling, error visibility for new planner/expense storage, dependencies, and accidental secret/development URL exposure.
- **Changes/evidence:** the new itinerary/expense readers report unreadable persisted data; validation guards dates, amounts, categories, and traveler counts. `npm audit` on 2026-12-16 reported zero vulnerabilities. See `SECURITY.md`.
- **Remaining limitations:** localStorage is not encrypted or backed up; static content and external services need ongoing review; a zero-vulnerability audit is only a point-in-time result.
- **Manual verification:** run release checks, inspect storage/error states, and repeat secret/dependency scans before deployment.

## 5. AI dependency — original 4/10

- **Issues reviewed:** the project chat could be mistaken for a live AI service; authorship/review history was not available.
- **Changes/evidence:** the chat remains a deterministic rule-based helper with source/estimate/unavailable labels and no API key or backend. AI-assisted work and unverified student-review fields are stated in `README.md` and `TEAM_CONTRIBUTIONS.md`.
- **Remaining limitations:** the visible branch/commit metadata does not identify which prior project code was AI-generated or which student independently reviewed it; the team must complete the review record honestly.
- **Manual verification:** ask the team to review this report and record their own contributions and modifications; inspect the chat's behavior and network requests.

## 6. Team collaboration — original 5/10

- **Issues reviewed:** the local checkout tracks `main`/`origin/main`, and one latest commit is visible; pull request history and per-member contribution evidence were not reviewed.
- **Changes/evidence:** the project owner supplied the names 응옌하투, 응웬티항, and 판탄투이 and stated that all three participate collaboratively. The roster and this limitation are recorded in `TEAM_CONTRIBUTIONS.md`, `README.md`, and `PROJECT_OVERVIEW.md`.
- **Remaining limitations:** individual responsibilities, module ownership, and contribution evidence are still missing and were not independently verified. A roster does not itself establish individual contributions.
- **Manual verification:** confirm the roster with team records and add only real, attributable commits/PRs or other evidence; ask each member to verify any responsibility recorded.

