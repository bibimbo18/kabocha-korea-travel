# KABOCHA deployment guide

This project is a Vite static single-page application. Deployment publishes the generated `dist/` directory; no application server or backend is required.

## Prerequisites

- A GitHub repository controlled by the project owner, with this project committed and pushed.
- Node.js **22.12.0 or newer** and npm. The requirement is declared in `package.json` and `.nvmrc`.
- A Vercel or Netlify account authorized by the owner to access the repository.
- A production build that succeeds locally:

  ```sh
  npm ci
  npm test
  npm run typecheck
  npm run lint
  npm run build
  ```

- Use the project directory as the deployment root. If it is nested inside a monorepo, set the provider's root/base directory to `korea-travel` (or its actual directory name).

## Vercel

1. Sign in to Vercel using the project owner's account or an account explicitly authorized by the owner.
2. Select **Add New → Project**, connect GitHub if needed, and import the owner's repository. If the repository is not listed, ask the owner to grant the Vercel GitHub App access; do not use or request their password or tokens.
3. Set the **Root Directory** to this project directory if it is not the repository root.
4. Confirm the settings:

   | Setting | Value |
   | --- | --- |
   | Framework preset | Vite (or Other; the repository config supplies build/output) |
   | Install command | `npm ci` |
   | Build command | `npm run build` |
   | Output directory | `dist` |
   | Node.js | 22.12+ |

5. Keep the repository's `vercel.json`; it runs `npm ci`, builds `dist/`, and rewrites application routes to `/index.html`.
6. Deploy a preview first. After verifying it, promote/deploy the production branch using the owner's chosen branch and domain settings.
7. Record the real deployment URL only after opening and verifying it. The current reported production URL and checks are listed under **Current deployment status** below.

## Netlify

1. Sign in to Netlify using the project owner's account or an account explicitly authorized by the owner.
2. Choose **Add new site → Import an existing project → GitHub**, authorize access if needed, and select the owner's repository.
3. Set the **Base directory** to this project directory if the app is nested; otherwise leave it at the repository root.
4. Confirm the settings:

   | Setting | Value |
   | --- | --- |
   | Build command | `npm run build` |
   | Publish directory | `dist` |
   | Node.js | 22.12+ (`.nvmrc`) |

5. Keep `netlify.toml` and `public/_redirects`; the Netlify config pins Node 22.12.0 and both files configure the SPA fallback. Netlify reads `netlify.toml` from the site root. If the project is nested, configure the correct base/package directory so the config and `public/_redirects` are included in the build.
6. Deploy a preview, verify it, then configure the production branch and domain in the owner's Netlify site.
7. Record a public URL only after it has been checked in a browser.

## Build and environment variables

- Install: `npm ci`
- Build: `npm run build`
- Publish: `dist/`
- Vite base URL: `/` (default; there is no `vite.config.ts`).
- Required application environment variables: **none**. The app does not read `import.meta.env` or `process.env`, and the repository contains no required API keys.
- Do not add secrets to client-side `VITE_*` variables: Vite embeds client variables in the public bundle. This app's translation, map search, and image features use external services without project API keys.
- Deploy at the domain root. A subpath deployment (for example `example.com/kabocha/`) is not configured; root-absolute asset paths and SPA routes would need deliberate base-path changes first.
- The hosting platform must serve existing static files normally and apply the configured fallback for application routes.

## Post-deployment verification

Use the actual provider URL and verify:

1. `/` loads with the Vietnamese default language and the Korea map retains the **EAST SEA (동해)** label.
2. `/planner`, `/destination/1`, `/destination/1/service/hotels`, and a nearby-place route load directly and still work after refresh.
3. `/favicon.svg`, `/korea-map.svg`, and `/korea-travel-map.jpg` load successfully; inspect the browser console/network panel for missing assets or runtime errors.
4. Client navigation and browser Back/Forward work between home, destination, service, and planner routes.
5. At mobile and desktop widths, navigation and planner/budget forms remain usable without horizontal overflow.
6. The itinerary and expenses can be saved and restored on the same browser. They are localStorage data, not server backups.
7. Language selection behaves as expected. Google Translate requires network access and may be blocked; verify its actual translation behavior separately.
8. External Naver/Google Maps links open. Do not treat static prices, sample ratings, opening hours, or route durations as live-verified.
9. Chat answers identify estimates and explicitly disclaim unavailable live data.
10. Check the provider's deployment log and save the commit SHA, deployment date, and verified public URL in the team's release records.

## Current deployment status

The deployment information below was supplied by the project owner. Public URL checks were also performed from this session on 2026-12-16.

| Item | Status |
| --- | --- |
| Source repository | [github.com/bibimbo18/kabocha-korea-travel](https://github.com/bibimbo18/kabocha-korea-travel) |
| Hosting provider | Vercel |
| Production branch | `main` (reported by the owner) |
| Public website | [https://kabocha-korea-travel.vercel.app/](https://kabocha-korea-travel.vercel.app/) |
| HTTP checks | Homepage, `/planner`, `/destination/1`, `/destination/1/service/hotels`, a Myeongdong detail URL, and the favicon/map assets returned HTTP 200. |
| Device/manual checks | The owner reports checking the homepage on iPhone and directly opening then refreshing `/planner` successfully. These device actions were not independently performed in this session. |

The local checkout is on `main` and tracks `origin/main`; its latest visible commit is `43ba22b` (`Prepare KABOCHA Korea Travel project for deployment`). The Vercel build log was not available, so that commit is not asserted as the deployed SHA. This confirms the public site is reachable and the tested URLs respond; it does not independently confirm the project dashboard settings, every interactive feature, or all mobile layouts. No Netlify deployment is reported. Keep the post-deployment checklist above for ongoing verification.

## Deployment steps used / owner follow-up

The reported deployment is associated with the GitHub repository above, the Vercel provider, and its `main` branch. The repository's intended settings are `npm ci`, `npm run build`, and `dist/`, with Node.js 22.12+ and SPA rewrites from `vercel.json`. The exact dashboard actions and build log were not provided, so they are not represented as independently observed facts.

For future updates, push reviewed changes to the owner-controlled GitHub repository and let the connected Vercel project build the configured production branch. Confirm the new deployment in Vercel and repeat route/asset checks before announcing a release. Never share account credentials or deployment tokens in project files or chat.
