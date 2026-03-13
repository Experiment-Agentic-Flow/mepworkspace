---
issueKey: HON-36803
issueType: Story
isEpic: false
isSpike: false
summary: "[Manage Bid Breakdowns] Show placeholder text when there are no bid breakdowns"
priority: Undecided
---

## Problem
Estimators need clear feedback when an estimate has no bid breakdowns. The bid breakdowns page currently needs explicit empty-state behavior so users understand that bid breakdowns are not yet supported for that estimate.

## Scope
- In scope: Bid breakdowns page behavior for estimates with and without default bid breakdowns.
- In scope: Empty-state placeholder copy in English and French (using the table text in the ticket, not image text).
- Out of scope: Enabling creation of bid breakdowns (referenced future work: `HON-36051`).
- Out of scope: Any text overhaul beyond the provided translation copy.

## Functional Requirements
1. When feature flag `FF TruEst_BidBreakdown` is enabled and a user opens an existing estimate with no default bid breakdowns, the bid breakdowns page must show an empty-state placeholder.
2. When feature flag `FF TruEst_BidBreakdown` is enabled and a user opens an estimate with default bid breakdowns, the bid breakdowns page must not show the empty-state placeholder.
3. The placeholder must display the provided localized copy:
- EN title: `No Bid Breakdowns`
- EN body: `Bid breakdowns are currently not supported within this estimate.`
- FR title: `Pas de repartition des offres`
- FR body: `Actuellement, les repartitions des offres ne sont pas prises en charge dans cette offre.`
4. Implementation must use the translation table text from the ticket description, not text inferred from the attached image.

## Non-Functional Requirements
1. Localization: Placeholder content must resolve correctly for English and French locales.
2. UX clarity: Empty-state message must be visible and readable on the bid breakdowns page without requiring user interaction.
3. Safety/regression: Existing behavior for estimates with default bid breakdowns must remain unchanged.
4. Feature-flag compliance: Behavior must only apply within the `FF TruEst_BidBreakdown` rollout context described in the ticket.

## Dependencies
- Feature flag: `FF TruEst_BidBreakdown`.
- Related future ticket: `HON-36051` (future text update when bid breakdown creation is supported).
- Attachment reference: `image-2026-03-04-13-22-20-498.png` (context only; not source of truth for copy).

## Acceptance Criteria
- [ ] With `FF TruEst_BidBreakdown` enabled, opening an existing estimate without default bid breakdowns and navigating to the bid breakdowns page shows placeholder text.
- [ ] With `FF TruEst_BidBreakdown` enabled, opening an estimate with default bid breakdowns and navigating to the bid breakdowns page does not show placeholder text.
- [ ] English placeholder title/body match the ticket table text.
- [ ] French placeholder title/body match the ticket table text.
- [ ] Placeholder copy source is the ticket table text, not the image.

## Open Questions
1. Should empty-state behavior also be enforced when `FF TruEst_BidBreakdown` is disabled, or is the story strictly scoped to enabled flag contexts?
2. Is the French copy intentionally unaccented in implementation (`repartition`, `repartitions`), or should diacritics be preserved from product-approved localization assets?
3. Are there analytics or telemetry expectations for empty-state impressions on this page?

## Notes
- Issue metadata extracted from Jira: Reporter `Marlies Mooijekind`, Assignee `Unassigned`, Status `To Do`.
- No Google Docs/Google Slides links were detected in description, attachments, comments, or parsed payload fields.
