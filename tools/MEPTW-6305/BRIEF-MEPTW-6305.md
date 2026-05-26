---
issueKey: MEPTW-6305
issueType: Story
isEpic: false
isSpike: false
---

# Requirement Brief — MEPTW-6305

## Metadata

| Field          | Value                                                    |
|----------------|----------------------------------------------------------|
| Summary        | Add Auto-Open toggle to the graphical takeoff calculator |
| Issue Type     | Story                                                    |
| Status         | To Do                                                    |
| Priority       | Undecided                                                |
| Reporter       | Sergiu Solomon                                           |
| Assignee       | Sergiu Solomon                                           |
| Labels         | —                                                        |
| Components     | —                                                        |
| Fix Versions   | —                                                        |
| Attachments    | None                                                     |
| Comments       | None                                                     |

### Linked Issues

| Relationship | Key         | Summary                                                                                      | Status             |
|--------------|-------------|----------------------------------------------------------------------------------------------|-------------------|
| Clones       | MEPTW-6282  | Move the takeoff calculator out of the Annotation Details side panel and into its own side panel | Dev Test Complete  |

### Referenced Issues (from description)

| Key         | Summary                                                                              | Type  | Status             | Component         |
|-------------|--------------------------------------------------------------------------------------|-------|--------------------|--------------------|
| MEPTW-5790  | Research moving the Takeoff Calculator Panel into its own "tool" on the right side panel | Spike | Dev Test Complete  | Graphical Takeoff  |

---

## Problem Statement

The ecui graphical takeoff workflow is encumbered by having the takeoff calculator inside the annotation details panel, which was designed only for annotation-selected scenarios. After MEPTW-6282 moved the takeoff calculator into its own side panel, an Auto-Open toggle is now needed so the takeoff calculator panel can automatically appear/disappear when annotations are selected or deselected — and the legacy auto-open behavior must be removed from the annotation-details component.

---

## Personas / Actors

1. **Estimator (ecui user)** — uses graphical takeoff to select annotations and perform takeoff calculations.

---

## User Stories

1. **As an** estimator, **I want** the takeoff calculator panel to have an Auto-Open checkbox **so that** the panel automatically opens when I select an annotation and closes when I deselect it.

2. **As an** estimator, **I want** the annotation-details panel to no longer auto-open when I select an annotation **so that** I am not forced into the annotation details workflow when I only need the takeoff calculator.

3. **As an** estimator, **I want** the Auto-Open toggle removed (hidden) from the annotation-details component **so that** there is a single, clear location for controlling auto-open behavior.

4. **As an** estimator, **I want** to be able to toggle auto-open on or off for the takeoff calculator **so that** I can choose between automatic panel management and manual control.

---

## Functional Requirements

| #   | Requirement                                                                                                                                   |
|-----|-----------------------------------------------------------------------------------------------------------------------------------------------|
| FR1 | The Auto-Open toggle must be removed (hidden) from the existing annotation-details panel.                                                    |
| FR2 | The annotation-details panel must no longer auto-open when an annotation is selected.                                                        |
| FR3 | The takeoff calculator panel must include an Auto-Open checkbox.                                                                              |
| FR4 | When Auto-Open is enabled on the takeoff calculator, selecting an annotation must automatically open the takeoff calculator panel.            |
| FR5 | When Auto-Open is enabled on the takeoff calculator, deselecting an annotation must automatically close (or hide) the takeoff calculator panel. |
| FR6 | When Auto-Open is disabled on the takeoff calculator, the panel must remain in its current open/closed state regardless of annotation selection. |
| FR7 | The shared code must not have any knowledge of Estimation Construct (ecui) — the implementation must remain domain-agnostic in shared layers. |

---

## Non-Functional Requirements

| #    | Requirement                                                                                                     |
|------|-----------------------------------------------------------------------------------------------------------------|
| NFR1 | **Maintainability**: Shared code must remain free of ecui/Estimation Construct-specific logic (per description). |
| NFR2 | **Backwards compatibility**: hcui and other apps using annotation-details must not be broken by hiding the toggle. |

---

## Acceptance Criteria

- [ ] The existing annotation-details panel has the Auto-Open toggle hidden.
- [ ] The annotation-details panel does not auto-open when an annotation is selected.
- [ ] The takeoff calculator panel has an Auto-Open checkbox.
- [ ] With Auto-Open enabled, the takeoff calculator panel appears when an annotation is selected.
- [ ] With Auto-Open enabled, the takeoff calculator panel disappears when an annotation is deselected.
- [ ] With Auto-Open disabled, annotation selection/deselection does not affect the takeoff calculator panel state.
- [ ] Shared library code contains no Estimation Construct-specific references.

---

## In Scope

- Adding Auto-Open checkbox to the takeoff calculator panel.
- Hiding (not deleting) the Auto-Open toggle from the annotation-details component.
- Disabling annotation-details auto-open behavior.
- Wiring annotation selection/deselection events to the takeoff calculator panel visibility.

## Out of Scope

- Moving the takeoff calculator into its own panel (already done in MEPTW-6282).
- Icon or tooltip changes for the takeoff calculator panel button.
- Mutual exclusion between takeoff calculator Auto-Open and annotation-details Auto-Open (the annotation-details auto-open is simply hidden/disabled, not toggled based on takeoff calculator state).
- Persisting the Auto-Open preference across sessions (not mentioned in the ticket).

---

## Open Questions

1. **Auto-Open default state**: Should the Auto-Open checkbox on the takeoff calculator panel default to enabled or disabled when the user first opens graphical takeoff?
2. **Persistence**: Should the Auto-Open preference be persisted (e.g., in user settings) so it survives page reloads or session changes?
3. **Mutual exclusion**: The spike (MEPTW-5790) mentioned that enabling Auto-Open for takeoff calculator should disable Auto-Open for annotation-details. Since MEPTW-6305 hides the annotation-details toggle entirely, is mutual exclusion still relevant or is it superseded?
4. **Spike research document**: The spike MEPTW-5790 references a Google Doc with detailed research results (`docs.google.com/document/d/1kFyRVIC4iem8j6yoZ_DznppYfwuYvGepErmPpNRzIP0`). This document was not extracted — it may contain additional implementation constraints or decisions.
5. **Panel close behavior**: When Auto-Open triggers a close, should the panel fully close or collapse? Should there be an animation or transition?
6. **Other apps**: Are there other apps besides ecui that consume the takeoff calculator panel and would be affected by the Auto-Open addition?

---

## Implementation Impact

| Area                        | Impact                                                                                 |
|-----------------------------|----------------------------------------------------------------------------------------|
| **Graphical Takeoff (ecui)**| Primary consumer — the takeoff calculator panel gains the Auto-Open toggle.             |
| **Annotation Details (shared)** | Auto-Open toggle hidden; auto-open behavior disabled. May affect hcui if it relied on auto-open. |
| **Shared libraries**        | Must remain domain-agnostic — no Estimation Construct references allowed.               |

---

## Validation Checklist

- [x] Jira issue successfully fetched and parsed
- [x] All required metadata extracted (summary, description, acceptance criteria)
- [x] Issue type determined and formatted (Story, not Epic, not Spike)
- [x] Google Docs check: no Google Docs in MEPTW-6305 description/comments/attachments (non-critical doc in linked MEPTW-5790 noted in Open Questions)
- [x] Requirement Brief contains testable, non-assumed content
- [x] Open Questions clearly identify missing or unclear requirements
