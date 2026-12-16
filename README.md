# KABOCHA — Korea Travel Guide

KABOCHA is a Vietnamese-first React single-page travel guide for South Korea. It uses React 17, TypeScript, and Vite. Its travel, destination, and budget information is bundled static content; it is not a booking, mapping, or live travel-data service.

## Features

- Interactive Korea map and destination guide pages. The supplied map keeps the **EAST SEA (동해)** label.
- Destination details, nearby attractions, travel-style suggestions, and outbound Naver/Google Maps searches.
- Personal itinerary with saved cities, city ordering, travel dates, and a free-form schedule per stop.
- KRW expense tracker with five categories, estimates versus actual spending, traveler count, totals, and per-person/day calculations.
- Five language choices: Vietnamese (default), English, Korean, Burmese, and Mongolian. Translation is delegated to the external Google Translate widget.
- Rule-based travel helper using the bundled guide data; it is not a generative AI service.
- KABOCHA Travel Deals: six itinerary packages displayed at ₩9,900, with package details, map-search links, filters, favorites, itinerary customization, and import into the existing planner.
- Browser-local persistence for language, favorites, itinerary choices, lodging selections, reviews, itinerary dates/schedules, and expense records.

### KABOCHA Travel Deals

The ₩9,900 display is for the **digital itinerary content only**. Flights, accommodation, transport, attraction tickets, meals, and other trip costs are separate. Payment, checkout, and tour reservations are not implemented. Package stop times and visit durations are flexible suggestions; no live schedules or reliable transport durations are supplied. Additional travel costs use a broad existing KABOCHA planning range, not live or destination-specific quotes.

The itinerary customizer is rule-based and uses the bundled attraction data; it is not AI. Favorites and imported deal stops are saved in versioned localStorage keys on this device. Imported stops remain editable/removable in `/planner`. Browse the catalog at `/deals`, then open a package at `/deals/<package-id>`.

## Requirements and local development

Use Node.js **22.12 or newer** (see `.nvmrc`) and npm. The installed Vite and Vitest versions require newer Node versions than Node 18.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. `npm start` is an alias for `npm run dev`.

## Commands

| Command | Purpose |
| --- | --- |
| `npm test` | Run the Vitest suite |
| `npm run typecheck` | Run `tsc --noEmit` |
| `npm run lint` | Run ESLint on `src/` |
| `npm run build` | Type-check and create the static production site in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run build:single` | Build and create the self-contained `KABOCHA.html` share file |

## Deployment

The app is built for a domain-root static deployment. `vercel.json` and `netlify.toml` configure the build output and SPA fallback; `public/_redirects` provides the Netlify fallback. Nested routes should serve `index.html`, then let the client resolve the route.

Checklist:

1. Connect the project to Vercel or Netlify, or use another static host with SPA fallback support.
2. Select Node 22.12+ and run `npm ci`.
3. Build with `npm run build`; publish `dist/`.
4. Confirm `/`, `/planner`, `/destination/1`, and `/destination/1/service/hotels` load directly and after refresh.
5. Confirm `/favicon.svg`, `/korea-map.svg`, and `/korea-travel-map.jpg` load from the deployed domain.
6. Smoke-test language selection, the map, itinerary, budget tracker, and external map links.
7. For each deployment, record and verify its actual public URL before describing that release as live.

**Public deployment:** [https://kabocha-korea-travel.vercel.app/](https://kabocha-korea-travel.vercel.app/) · Vercel, `main` branch (provided by the project owner). On 2026-12-16, HTTP checks from this session returned 200 for `/`, `/planner`, `/destination/1`, `/destination/1/service/hotels`, a Myeongdong detail route, and the favicon/map assets. The owner reports checking the homepage on iPhone and refreshing `/planner` after opening it directly; those device actions were not independently repeated here.

See [DEPLOYMENT.md](./DEPLOYMENT.md) for owner-authorized GitHub import steps, provider settings, and the complete post-deployment checklist.

## Data names

In `src/data/destinations.ts`, `name` is the display label, `englishName` is the English place name, and `koreanName` is the Hangul place name. `nameKR` is retained as a Korean map-search alias. `addressKR` currently falls back to the Korean place name; it is not a street address. Destination guides do not contain verified street addresses.

## Data and service limitations

- Destination and nearby-place descriptions are static editorial data. Visit durations and the general ₩70,000–250,000+ per-person/day range are suggestions, not live prices or quotes.
- The itinerary stores one date and one free-form schedule per destination stop. It does not generate a multi-activity calendar or estimate intercity travel time; it links to Google Maps for current routing.
- The expense tracker stores user-entered KRW amounts in this browser only. It has no currency conversion, account, cloud sync, or server backup.
- Map searches open third-party mapping services. The app does not verify their current addresses, routes, hours, availability, ratings, or prices.
- Google Translate requires network access. The interface requests translation but does not ship complete first-party translations; if the external widget is blocked, some UI may remain Vietnamese.
- The chat helper answers a limited set of topics from bundled data. It has no live weather, opening hours, booking availability, or AI/API connection.
- Reviews, favorites, and planner information are stored in localStorage. They are not shared across browsers or devices; avoid storing sensitive information there.

## Project map

```text
src/
  pages/HomePage.tsx           application shell, client-side routes, map and page composition
  components/TravelDeals.tsx   Travel Deals catalog, package details and customization
  components/TripPlanning.tsx  city planner, imported package stops and expense tracker
  data/travelDeals.ts          package data composed from existing destinations/attractions
  utils/travelDeals.ts         filtering, customization, import and localStorage logic
  types/travelDeals.ts         Travel Deals domain types
  components/                 map, destination, service, budget and chat UI
  data/                        destination, nearby-place, guide and recommendation content
  utils/                       routing, persistence, currency, maps and chat rules
  types.ts                     shared application types
  __tests__/                   Vitest tests
```

The project has no React Router dependency; route parsing and history handling live in the existing page/helper code. `KABOCHA.html` is a generated single-file artifact and is not the normal deployment entry point.

## Team

The official team roster, as provided by the project owner:

- 응옌하투
- 응웬티항
- 판탄투이

All three members participate in developing the project collaboratively. Individual roles, module ownership, and contribution evidence were not provided, so this README does not assign separate responsibilities. See [TEAM_CONTRIBUTIONS.md](./TEAM_CONTRIBUTIONS.md), the [team collaboration record](./TEAM_COLLABORATION.md), and the [team evidence checklist](./TEAM_EVIDENCE_CHECKLIST.md).

## AI assistance and team records

AI-assisted changes in this working session include itinerary/expense persistence and validation, destination-name semantics, chatbot response labeling, tests, and project documentation. The local checkout now tracks the owner's `main` branch, but this deployment update did not review the full commit/pull-request history or verify which changes a student or team member independently reviewed or modified. Complete that record in [TEAM_CONTRIBUTIONS.md](./TEAM_CONTRIBUTIONS.md) before submission. See [PROJECT_OVERVIEW.md](./PROJECT_OVERVIEW.md) for the architecture and known limitations.

