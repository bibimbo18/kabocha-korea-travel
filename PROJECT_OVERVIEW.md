# Project overview

## Purpose and stack

KABOCHA is a client-side travel guide for South Korea with a Vietnamese-first interface. The current stack is React 17, TypeScript, Vite 8, and Vitest. No server/API layer or authentication is present.

## Structure and responsibilities

- `src/pages/HomePage.tsx` composes the application shell, browser-history routing, map, destination pages, language selector, and saved-state wiring.
- `src/components/MapParts.tsx` and `src/components/RegionImage.tsx` provide map/destination presentation and image fallback behavior.
- `src/components/TripPlanning.tsx` contains the existing trip-style, city planner, budget chooser, and KRW expense tracker.
- `src/components/ServiceViews.tsx` contains destination service and recommendation views.
- `src/components/TravelChatWidget.tsx` renders chat; `src/utils/travelReply.ts` provides its deterministic rule-based responses.
- `src/data/` stores static destinations, guides, nearby locations, and recommendation data.
- `src/utils/` contains route parsing, localStorage, currency, external map URL, itinerary, expense, translation, and chat helpers.
- `src/types.ts` contains shared domain types.
- `src/__tests__/` contains Vitest unit and render tests.

The two larger UI modules, `HomePage.tsx` and `TripPlanning.tsx`, are 346 and 390 lines respectively at the time of this audit. They have clear page-level responsibilities but remain candidates for future, behavior-preserving extraction; splitting them solely to reduce line count is not warranted.

## Important behavior and decisions

- The page uses the browser URL and History API for `/planner`, `/destination/:id`, `/destination/:id/:spot`, and `/destination/:id/service/:service`. Route parsing is in `src/utils/travelHelpers.ts`; no routing package is installed.
- Destination `name` is the display label, `englishName` is the English place name, and `koreanName` is the Hangul name. `nameKR` is a Korean search alias. `addressKR` is a search string fallback, not an asserted street address.
- Itinerary ordering/dates/schedules and expense tracking use separate versioned localStorage keys. Parse/write failures for those new records are surfaced in the planner instead of immediately replacing unreadable records.
- `src/utils/travelReply.ts` labels answers as guide, estimate, unavailable, or clarification; it answers from static data and explicitly declines real-time information.
- Vercel and Netlify use the Vite output directory `dist/` and an SPA fallback. The build assumes deployment at the domain root.

## Current constraints

1. Translation depends on the external Google Translate widget; there is no complete first-party translation catalog.
2. Static destination/attraction copy and budget ranges are not live verified data.
3. No exact street addresses or reliable intercity durations are bundled; external map search is used instead.
4. localStorage is per browser, unencrypted, quota-limited, and has no account/cloud backup.
5. There is no public deployment URL or repository Git metadata available in this project folder, so deployment ownership and commit-level team evidence cannot be confirmed here.

See [FEATURE_STATUS.md](./FEATURE_STATUS.md), [TESTING.md](./TESTING.md), and [SECURITY.md](./SECURITY.md) for verification details.
