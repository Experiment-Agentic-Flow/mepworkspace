---
issueKey: MEPTW-6316
issueType: Story
isEpic: false
isSpike: false
---

# Requirement Brief

## Overview
MEPTW-6316 requests a login-time entitlement check for Estimation Construct so users without a valid product entitlement are not signed in and are instead shown a no-license experience. The ticket explicitly targets the Estimation Construct product name and references reuse of the existing no-license pattern already used by Estimation MEP and LiveCount.

## Metadata
- Summary: Customer signing in without a valid entitlment should be shown "no license" (not logged in)
- Status: In Progress
- Issue Type: Story
- Priority: Undecided
- Reporter: Gary Joyce
- Assignee: George Folea
- Created: 2026-02-18T10:56:16.414+0000
- Updated: 2026-04-16T12:17:43.625+0000
- Labels: None returned by Jira
- Components: None returned by Jira
- Linked Issues: None returned by Jira
- Comments: None returned by Jira

## Personas and Actors
- Estimator: primary end user described in the user story
- Authentication or sign-in flow: system actor that must gate access based on entitlement status

## Scope
### In Scope
- Add a login-time check when a user signs in to Estimation Construct
- Verify the user has an entitlement that includes feature code FEA-SUB-EST-GC-BASE
- Verify the entitlement containing that feature is valid or active
- Allow sign-in to continue when the entitlement check passes
- Prevent sign-in and route the user to a no-license page when the entitlement check fails
- Ensure the no-license experience mentions Estimation Construct specifically or is generic, but does not mention other product names

### Out of Scope
- Removing or changing the sidebar on the no-license screen for this story; the grooming notes say this may still be present and will be handled separately
- Any product entitlement behavior for products other than Estimation Construct, except as a reuse reference
- New requirements not stated in Jira for telemetry, administration, localization, or backend API changes

## Requirements
### Functional Requirements
1. The Estimation Construct sign-in flow must check whether the user has an entitlement containing feature FEA-SUB-EST-GC-BASE.
2. The sign-in flow must verify that the entitlement containing FEA-SUB-EST-GC-BASE is valid or active.
3. If both entitlement conditions are satisfied, the user must be logged on as usual.
4. If either entitlement condition fails, the user must not be logged on.
5. When the user is not logged on because of missing or inactive entitlement, the application must force navigation to a no-license page.
6. The no-license page content must mention Estimation Construct specifically or remain generic, and must not reference other product names.
7. The solution should reuse the existing no-license experience used by Estimation MEP or similar products where feasible, because the ticket explicitly calls for reuse.

### Non-Functional Requirements
1. The entitlement validation must occur as part of login handling so unauthorized users are blocked before entering the product.
2. Messaging must be product-correct: any displayed product name must be Estimation Construct or generic.
3. The solution should align with the established no-license pattern already used in Estimation MEP and LiveCount, per grooming notes, to preserve consistency.

### Acceptance Criteria
- [ ] Signing in to Estimation Construct checks for entitlement feature FEA-SUB-EST-GC-BASE.
- [ ] The entitlement used for the check is verified as valid or active.
- [ ] Users with a valid active entitlement are logged in normally.
- [ ] Users without the required valid active entitlement are not logged in.
- [ ] Users who fail the entitlement check are sent to a no-license page.
- [ ] The no-license page mentions Estimation Construct specifically or uses generic wording and does not mention a different product.
- [ ] Sidebar presence on the no-license page is accepted for this story.

## Dependencies
- An entitlement source capable of determining whether the signed-in user has feature FEA-SUB-EST-GC-BASE
- A way to determine whether the matching entitlement is valid or active
- An existing no-license page or reusable no-license pattern, as referenced by the attached screenshot and grooming notes
- Reference behavior already implemented in Estimation MEP, with LiveCount noted as another product using a similar feature-check approach

## Assumptions
- Assumption A1: Reuse refers to matching the existing no-license experience and entitlement-gating behavior already present in Estimation MEP or similar products, because Jira requests reuse but does not identify a specific shared component, route, or library.
- Assumption A2: The entitlement check happens during the interactive sign-in flow before a user is considered logged in, because the acceptance criteria say users should not be logged in when the check fails.

## Open Questions
1. What is the authoritative service, endpoint, or client-side mechanism for determining whether feature FEA-SUB-EST-GC-BASE exists and is active for the signed-in user?
2. Which exact no-license page, route, or shared UI implementation should Estimation Construct reuse from Estimation MEP or other products?
3. Should the no-license page use product-specific wording for Estimation Construct, or should the final content remain generic?
4. Are there any edge-case requirements for expired sessions, delayed entitlement responses, or entitlement-service failures, or should those follow the existing Estimation MEP pattern?

## Dependencies and Impact Note
No labels or components were provided in Jira, so ownership cannot be mapped to a specific team or library from metadata alone. Based on the ticket text only, the likely impact area is the Estimation Construct login flow plus whichever entitlement-check and no-license experience is already used by Estimation MEP or LiveCount.

## Links and Attachments
- Jira Issue: https://jira.trimble.tools/rest/api/2/issue/5110867
- Attachment: screenshot-1.png (image/png, created 2026-02-18T10:56:40.547+0000)
- Attachment URL: https://jira.trimble.tools/secure/attachment/3834707/screenshot-1.png
- Google Docs or Presentations detected: None in the Jira description, returned comments, or returned attachments
