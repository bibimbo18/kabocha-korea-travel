# Security and privacy notes

## Application model

KABOCHA is a static client-side application. The checked source contains no server, user authentication, payment processing, or first-party API credentials. Searches of application/configuration source for common local development URLs and credential-like strings should be repeated before release; generated bundles and `node_modules` are not source-of-truth.

During this review, targeted searches of `src/`, `public/`, `index.html`, `package.json`, and hosting configuration found no localhost/127.0.0.1 references or matches for the common credential formats checked. This is a narrow pattern scan, not proof that every possible secret is absent.

## User data

- Favorites, planner selections, reviews, language, trip dates/schedules, and expenses are stored in browser localStorage.
- localStorage is not encrypted, not shared across devices, and can be cleared by browser settings. Do not enter sensitive personal or payment information.
- Some existing stores normalize or discard invalid records. New itinerary/expense readers expose malformed JSON and their write failures in the UI, but there is no export/import or backup workflow.
- Reviews remain local to the browser; the app does not submit them to a server.

## External services and content

- Google Translate receives page content for translation when used. It is an external dependency, may be blocked, and is not required for the Vietnamese base interface.
- Unsplash, Wikimedia image lookup, Google Maps, and Naver Maps are external resources/links. Availability and third-party content are not controlled by this app.
- The chatbot is deterministic and uses bundled data; it does not send questions to an AI service.

## Dependency review

`npm audit` was run on 2026-12-16 against the current lockfile and reported **0 vulnerabilities** across 236 installed/declared dependency entries (including optional entries). This is a point-in-time registry result, not a guarantee of future safety. Re-run `npm audit` when dependencies or the lockfile change and review advisories before upgrades.

The clean install also emits an npm deprecation warning that the pinned ESLint 9.39.5 release is no longer supported. It is not reported as a vulnerability; plan a compatibility-tested tooling update rather than making an unrelated upgrade in this change.

## Release checks

1. Run `npm audit`, `npm test`, `npm run typecheck`, `npm run lint`, and `npm run build`.
2. Search tracked application/configuration files for secrets and unintended development URLs.
3. Confirm deployment uses HTTPS and SPA fallback.
4. Test storage restoration and invalid-data/error states in an isolated browser profile.
5. Reassess third-party translation/image behavior and disclose the data flows to users.

