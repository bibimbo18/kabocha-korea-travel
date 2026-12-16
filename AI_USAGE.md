# AI Usage Record

## Purpose and evidence standard

This record describes AI assistance that is supported by the project files or the
available work-session history. It does not claim that AI created the project,
originated every feature, or wrote all of its code. A changed file is evidence
that a change exists; by itself, it does not establish who reviewed or approved
that change.

The available project materials do not include an exported, complete prompt
transcript, AI-generated design files, or a per-member review log. Prompt
examples below are excerpts from actual requests visible in the available
project work history. They are not a complete record.

## 1. AI-assisted idea generation

The available evidence does not establish that AI originated the KABOCHA
project idea. The project owner supplied feature requirements and asked for
implementation; AI assistance was used to interpret and work against those
requirements.

One concrete example is the owner's Travel Deals specification, which described
six Korea itinerary packages, a ₩9,900 digital itinerary price, customization,
favorites, filters, planner integration, and explicit limits on payment and
booking claims. The specification is present in the available conversation
history; a separately archived prompt transcript is not present in the
repository.

The product decisions visible in that specification—such as the package price,
what it covers, and which functions are out of scope—are requirements supplied
by the project owner. They should not be attributed to AI ideation.

## 2. AI-assisted UI/UX design

The available requests asked that new work preserve KABOCHA's existing visual
identity, remain responsive, and avoid unrelated redesign. The current source
contains the existing page and component layouts, plus language-selector and
font-fallback adjustments in [HomePage.tsx](./src/pages/HomePage.tsx) and
[global.css](./src/styles/global.css).

No AI-generated wireframes, mockups, usability-study results, or design
approval records were found in the reviewed project materials. The available
evidence supports implementation assistance on existing UI, not a claim that AI
designed the complete visual system. Whether team members accepted or revised
each UI suggestion is not documented.

## 3. AI-assisted development

The existing project record says AI assistance was used in working sessions for
itinerary and expense logic, destination metadata and chatbot responses, tests,
and documentation. It also explicitly leaves student/team review unverified;
see [TEAM_CONTRIBUTIONS.md](./TEAM_CONTRIBUTIONS.md).

Examples visible in the available work history and source include:

- The itinerary/planner synchronization work is represented by
  [sharedItinerary.ts](./src/utils/sharedItinerary.ts) and related planner
  code. The history describes a shared browser-local storage model and legacy
  data migration; individual student authorship is not established.
- Travel Deals filtering and customization logic is in
  [travelDeals.ts](./src/utils/travelDeals.ts), with UI in
  [TravelDeals.tsx](./src/components/TravelDeals.tsx).
- The recent five-language work added an internal dictionary and language
  context in [translations.ts](./src/i18n/translations.ts) and
  [LanguageContext.tsx](./src/i18n/LanguageContext.tsx), then connected selected
  page content to them. This is partial localization, not a complete translation
  of all application content.

These are examples of AI-assisted work recorded in the available context, not
proof that AI wrote every line of the referenced files.

## 4. AI-assisted debugging

Two concrete debugging cases are visible in the recent language-support work:

1. TypeScript reported that `PropsWithChildren` required a type argument in the
   installed React typings. The provider declaration was adjusted to use
   `React.FC`, after which `npm run typecheck` passed.
2. An existing render test expected plain language names in `<option>` labels.
   The selector was updated to include flag symbols as requested, and the test
   expectations were updated to match the rendered labels. The test suite then
   passed.

The corresponding implementation and test files include
[LanguageContext.tsx](./src/i18n/LanguageContext.tsx),
[app.test.tsx](./src/__tests__/app.test.tsx), and
[languageSwitch.test.tsx](./src/__tests__/languageSwitch.test.tsx). The command
results are from the available work session; no separate CI report is included
here.

## 5. AI-assisted testing

AI assistance was used to add or update automated test cases and to run the
project's existing checks. The current language test covers switching among the
five configured language codes, persistence, selected page content, and
non-empty entries in the internal translation dictionary. Chat reply tests
include Mongolian and Myanmar city/topic examples.

At the end of the available language-support work, the reported results were:

- `npm test`: 73 tests passed across 13 test files.
- `npm run typecheck`: passed.
- `npm run lint`: passed.
- `npm run build`: passed.

These checks do not prove complete translation coverage, native-speaker
language quality, font rendering on every device, or that an individual team
member independently reviewed the changes. See [TESTING.md](./TESTING.md) for
the project's broader test guidance.

## 6. AI-assisted translation

The five configured languages are Korean, English, Vietnamese, Mongolian, and
Myanmar. AI assistance was used to add curated strings for selected navigation,
home, Planner, Travel Deals, chatbot-shell, and 404 content in
[translations.ts](./src/i18n/translations.ts).

Translation coverage is incomplete. Destination and guide data, many service
forms and status messages, portions of Planner and Travel Deals, and
rule-generated chatbot replies may remain Vietnamese or use the existing
Google Translate fallback. The chatbot's static shell being translated does not
mean its generated answer text is translated.

Mongolian and Myanmar copy has not been verified by native speakers. No claim
is made that all five languages are complete, idiomatic, or visually correct on
all devices. Human linguistic review and device/font testing remain outstanding.

## 7. AI-assisted documentation

[TEAM_CONTRIBUTIONS.md](./TEAM_CONTRIBUTIONS.md) records that AI assistance was
used to draft or update project, testing, feature, security, and evaluation
documentation in prior work sessions. This attribution is based on that project
record; the repository does not contain a complete prompt-by-prompt history for
those documents.

This file is itself an AI-assisted documentation draft based on the available
repository materials and conversation context. The project team should verify
its factual statements before submission.

## 8. Human verification and team decisions

The project owner's requirements specify product constraints, including the
digital-only nature of the ₩9,900 Travel Deals package, the requirement to
preserve existing functionality, and the requested language set. These are
documented requirements, not evidence of individual member authorship.

The owner-provided team roster and collaborative participation statement are
recorded in [TEAM_CONTRIBUTIONS.md](./TEAM_CONTRIBUTIONS.md). That document
states that individual responsibilities and review evidence were not provided
or independently verified. Accordingly, this file does not assign AI-related
tasks or approvals to any named member.

Automated checks were run in the available development session. No evidence was
provided that each member personally reviewed the AI-assisted code, validated
all translations, or performed the device checks. The team should record who
reviewed each change, what they changed, and how they verified it rather than
backfilling unverified claims.

## 9. AI usage evidence

| Evidence | Status | What it supports | What it does not prove |
| --- | --- | --- | --- |
| Available project conversation containing feature and language requirements | Available in the current work context; no complete transcript file in the repository | The owner supplied concrete prompts/specifications, including the Travel Deals and five-language requests | A complete prompt history, AI model/version for every past session, or authorship of earlier code |
| [TEAM_CONTRIBUTIONS.md](./TEAM_CONTRIBUTIONS.md) | Present | The project record acknowledges AI-assisted work and identifies missing individual review evidence | Which member wrote, reviewed, or approved any particular line |
| [translations.ts](./src/i18n/translations.ts), [LanguageContext.tsx](./src/i18n/LanguageContext.tsx), and connected components | Present | Internal translation work exists in source | Complete five-language coverage or native-speaker approval |
| [languageSwitch.test.tsx](./src/__tests__/languageSwitch.test.tsx), [travelReply.test.ts](./src/__tests__/travelReply.test.ts), and [app.test.tsx](./src/__tests__/app.test.tsx) | Present | Automated language-selection and chatbot test cases exist | Manual browser/device verification or comprehensive UI translation coverage |
| Test, typecheck, lint, and build command results from the available work session | Available in the session output; no separate CI artifact linked here | Those commands passed at that point in the working tree | Future builds, deployed behavior, or individual team review |
| AI prompt/export archive, review annotations, per-member change log, native-speaker translation review, and device/font screenshots | Not provided; collect if available | Could provide stronger provenance, review, and visual-language verification | These must not be represented as existing evidence until actually collected |

### Evidence to add before academic submission

- Export or preserve the relevant AI conversations if permitted by the course,
  and redact private information before sharing.
- Have team members record the files they personally reviewed or modified and
  the checks they actually performed.
- Attach actual test/CI output and visual screenshots if the course requires
  them; do not recreate or fabricate historical evidence.
- Obtain native-speaker review for Mongolian and Myanmar and record the
  reviewers' real findings and corrections.
