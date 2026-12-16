# Team contributions

## Evidence available

The local checkout is on `main` and tracks `origin/main`; the latest visible commit is `43ba22b` (`Prepare KABOCHA Korea Travel project for deployment`). The project owner also supplied the remote repository [bibimbo18/kabocha-korea-travel](https://github.com/bibimbo18/kabocha-korea-travel). This update did not review pull requests or verify author responsibilities or individual review work. The roster below is owner-provided and was not independently verified; no individual contribution is attributed here.

The project owner supplied the official member names below and states that all three participate in developing the project collaboratively. Individual responsibilities, feature ownership, and evidence were not supplied or independently verified. Do not infer them from file ownership or AI-generated changes.

| Team member | Participation | Individual responsibilities or modules | Evidence of individual contribution |
| --- | --- | --- | --- |
| 응옌하투 | Collaborative project development (reported by project owner) | Not provided; confirm with the team | No individual evidence provided or verified |
| 응웬티항 | Collaborative project development (reported by project owner) | Not provided; confirm with the team | No individual evidence provided or verified |
| 판탄투이 | Collaborative project development (reported by project owner) | Not provided; confirm with the team | No individual evidence provided or verified |

## AI assistance and review

AI assistance was used in this working session to inspect and modify itinerary/expense logic, destination metadata/chat responses, automated tests, and documentation. This statement does not identify a student author or establish that a team member reviewed every change.

| Work item | AI assistance in this session | Student/team review or modifications | Evidence |
| --- | --- | --- | --- |
| Planner and expense tracking | Implemented/updated validation, persistence, calculations, and UI | _Record who reviewed or changed this and what they changed_ | Relevant source and test files; individual attribution not verified |
| Destination names and chatbot | Added explicit English destination names and refined rule-based response provenance | _Record review/verification and sources checked_ | `src/data/destinations.ts`, `src/utils/travelReply.ts`, related tests |
| Documentation | Drafted project, testing, feature, security, and evaluation documents | _Review factual accuracy and complete team records_ | This folder |

## Suggested Git workflow

For future collaboration in the existing repository:

1. Use short-lived feature branches named for the task.
2. Keep commits focused and use descriptive messages.
3. Open a pull request for review; link the related issue and record reviewers.
4. Run the checks in [TESTING.md](./TESTING.md) before merge.
5. Keep `main` deployable; record the exact commit and deployed URL for each release.

No commit IDs, reviewers, or collaboration events are asserted by this template.

