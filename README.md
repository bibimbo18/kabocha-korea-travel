# KABOCHA

KABOCHA is a Korean-default travel guide for exploring destinations in South Korea. It is a React 17 and TypeScript single-page app built with Vite.

## Main features

- Interactive South Korea illustration with selectable city markers and city detail pages.
- Destination guides with food, lodging, transport, culture, nearby places, and map search links.
- Budget recommendations, hotel and food search links, and a multi-day itinerary planner with KRW cost estimates.
- A personal itinerary grouped by city, with saved favorites, hotel bookings, and budget selections.
- Travel-style recommendations, photo guidance, and weather-sensitive Plan A / Plan B suggestions.
- Review forms, a rule-based travel chat helper, and Vietnamese, English, Korean, Burmese, and Mongolian translation controls. Korean is the default; the selected language is stored in `localStorage` under `kabocha-language`.

## Run locally

Requires Node.js and npm.

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). The `npm start` command is an alias for the Vite development server.

## Build and preview

```bash
npm run build
npm run preview
```

The production site is written to `dist/`. Static hosts should rewrite application routes such as `/planner`, `/destination/...`, `/deals`, and `/deals/seoul-city-escape` to `index.html` so direct visits and page refreshes work.

## Data and service limits

- Destination and guide content is bundled as static project data. Budget amounts, sample hotel cards, sample ratings, and itinerary costs are labeled as estimates or illustrations; they are not live provider quotes.
- Hotel and restaurant search links open Naver Maps or Google Maps. Opening hours, availability, ratings, and current prices should be verified with those providers.
- Reviews submitted in the app are stored in the current browser's `localStorage`. They are not sent to a server or shared with other visitors. Editorial examples are labeled as KABOCHA reference content.
- Favorites, budget selections, hotel bookings, language selection, and generated itineraries use browser `localStorage`; there is no account or cross-device synchronization.
- The chat helper matches supported travel topics to bundled guide data. It is not connected to a generative AI service and has no API key or backend.
- Google Translate and Wikimedia Commons image lookup require an internet connection. The app falls back to bundled destination images when an image lookup fails.
- `src/components/CartoonMap.tsx` is an unused legacy placeholder; the active map is rendered by `HomePage.tsx` and uses `public/korea-travel-map.jpg`.

## Quality commands

`npm run build` runs the TypeScript compiler (`tsc --noEmit`) and creates the Vite production bundle. This repository does not currently define a separate lint or unit-test script.
