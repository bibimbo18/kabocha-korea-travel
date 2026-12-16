# Feature status

Status reflects the source tree and automated/local checks; it does not imply live-provider verification.

| Area | Status | Evidence and limitations |
| --- | --- | --- |
| Korea map and destination selection | Implemented | Static map asset and selectable destination markers in `HomePage.tsx`; map image alt text names EAST SEA and Yellow Sea. Some neighborhood destinations are detailed destinations rather than separate map markers. |
| Destination guides/details | Implemented with data limits | Bundled static guides, nearby attractions, transit notes, suggested duration, and estimate range. No street-level address feed; map link is a search. |
| Name semantics | Explicit | `name` is the display label, `englishName` is English, `koreanName` is Hangul; `nameKR` remains a Korean search alias. |
| Planner | Implemented | Add/remove cities, reorder stops, trip start/end dates, one date and free-form schedule per stop, validation, local persistence, and map routing link. No generated activity-by-activity calendar or reliable travel-time estimate. |
| Expense tracker | Implemented | KRW categories (accommodation, food, transport, attractions, shopping), estimate/actual totals, multiple travelers, daily and per-person calculations, add/edit/remove, validation, and local persistence. No exchange conversion or cloud sync. |
| Five language choices | Partial / external dependency | Vietnamese is default; selection persists and updates the document language. Google Translate is requested externally; full-page translations are not bundled or guaranteed. |
| Chat helper | Implemented as rule-based guide | Static-data answers for attractions, food, lodging, transport, budget, and explicit unavailable live data. No generative model/API, real-time weather, hours, or booking data. |
| Saved data | Browser-local | Favorites, selected budget/lodging items, reviews, language, itinerary, and expenses use localStorage. No account or cross-device backup. Invalid data in itinerary/expense records is reported; other existing stores retain their prior validation/fallback behavior. |
| Navigation and SPA refresh | Configured | Client route parser plus Vercel/Netlify SPA fallback. Must still be checked on the actual deployment provider. |
| Responsive UI | Implemented in CSS; manual check required | Existing responsive styles plus planner/destination additions. Verify target devices and overflow manually. |
| Deployment | Ready to configure, not live-verified | Vercel and Netlify configuration files exist. No public deployment URL was supplied or created in this work. |

