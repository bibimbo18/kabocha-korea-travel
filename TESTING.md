# Testing and release checklist

## Automated checks

Run from the project root using Node.js 22.12+:

```sh
npm ci
npm test
npm run typecheck
npm run lint
npm run build
```

The Vitest suites cover currency formatting, destination data, itinerary date/order/persistence helpers, budget validation/calculations/persistence, language selection state, map URLs, route parsing, chat replies, and application rendering. Travel Deals tests cover six-package catalog rendering, package detail disclosures and map links, city/duration/style/traveler/budget filtering, favorites persistence, customization preferences, planner import/edit/remove and duplicate prevention, invalid localStorage values, and import interaction feedback. The language test verifies the selected code, localStorage value, document `lang`, and the request to Google Translate; it cannot verify that Google's external service actually translates the page.

## Manual browser verification

Use a private/test browser profile so test data does not overwrite a real travel plan.

1. Visit `/`, select a city on the map, open its guide, and use the back control.
2. Check the visible map label is **EAST SEA (동해)** and confirm city labels/details match the destination data.
3. Open `/destination/1`, then `/destination/1/service/hotels`; refresh each route and use browser Back/Forward.
4. Open `/planner` directly and refresh it. Add a city not already selected, reorder the stops, set a complete trip date range, enter a stop date and schedule, and reload to verify restoration.
5. Add an expense with a category and kind, edit it, remove it, change traveler count, and verify totals and per-person/per-day calculations. Reload and verify persisted entries.
6. Try an empty title, zero/fractional amount, invalid date, and invalid trip range; confirm inline errors and that invalid expense data is not saved.
7. Switch among all five language options. Verify selector, `document.documentElement.lang`, and stored language. If Google Translate is blocked, record that translated copy could not be verified.
8. Open chatbot prompts for attractions, food, budget, and current weather/opening hours. Verify estimates are labeled and live-data questions are explicitly declined.
9. At widths around 375px, 768px, and 1280px, check navigation, planner forms, destination cards, and horizontal overflow.
10. Open `/deals` and directly open/refresh `/deals/seoul-city-escape`. Confirm all six packages, filters, favorite persistence, empty state, detail and map-search links.
11. On a package detail, generate one-, two-, and three-day rule-based itineraries using different styles, budgets, and paces. Confirm the UI does not claim AI generation or live costs.
12. Add a package to `/planner`, refresh, edit a schedule and remove a single stop. Try importing the same package again and confirm duplicate feedback; remove all imported stops and confirm re-import is possible.
13. Confirm the displayed ₩9,900 disclosure says digital itinerary only and no payment or reservation is falsely confirmed.
14. Restore or clear only the test profile's localStorage keys after testing.

## Production and deployment verification

After `npm run build`, run `npm run preview -- --host 127.0.0.1 --port 4173`. Check the root and nested paths directly (for example `curl -I http://127.0.0.1:4173/destination/1`, `/planner`, `/deals`, and `/deals/seoul-city-escape`) and in a browser. Verify static assets return successfully. Stop the local preview server when finished.

For Vercel/Netlify, confirm the platform uses Node 22.12+, `npm ci`, `npm run build`, and `dist/`; ensure the rewrite/redirect rules remain enabled. Test a real deployed URL before claiming deployment is complete. There is currently no verified public URL.

