# Work Package ↔ Assembly Assignments User Stories

**Generated From:** `workflow-extractions/WORK_PACKAGE_ASSEMBLY_ASSIGNMENTS_WORKFLOW_EXTRACTION.md`
**Date:** 2026-04-17
**Total Scenarios:** 27 active + 1 deferred (out of scope)
**User Stories:** 6 active + 1 deferred
**Source Recording:** `Work Package Assembly Assignments demo.mp4` (Ian Struthers, 2026-04-16 11:27 BST)

> **Output Location:** `apps/fabui-design/docs/workflow-extractions/WORK_PACKAGE_ASSEMBLY_ASSIGNMENTS_USER_STORIES.md`

---

## Epic Context

**Proposed Epic:** Work Package ↔ Assembly assignment *(New — child of [FAB-114](https://jira.trimble.tools/browse/FAB-114) "Work package creation in isolation")*

**Problem:** Work Packages today are created with a name, dates, tags and a workshop but they are not yet linked to the model content (Assemblies and loose parts) that make up their fabrication scope. The [FAB-114](https://jira.trimble.tools/browse/FAB-114) ("creation in isolation") and [FAB-116](https://jira.trimble.tools/browse/FAB-116) (defining WPs) work closes the naming/metadata gap; this epic closes the *content* gap so a Work Package is actually usable on the shop floor.

**Goals:**
- Make it possible to attach Assemblies and loose parts to a Work Package — either during creation or afterwards via edit.
- Make it natural to group loose parts first (by area) and turn them into Assemblies later, with the parent Work Package inherited automatically.
- Make Work Package membership visible in the 3D viewer so Site Superintendents and VDC Coordinators can validate scope without opening a spreadsheet.

**Success Metrics:**
- A Site Superintendent can go from a placeholder Work Package to a fully populated one (assemblies + loose parts) without leaving the 3D Viewer page.
- A VDC Coordinator can create N assemblies inside a pre-scoped Work Package without having to re-pick the Work Package N times.
- Every element that belongs to a Work Package is visually traceable to that Work Package in the viewer.

**Out of Scope (this epic):**
- Work Package *creation* fields (name, dates, tags, status, workshop) — already covered by [FAB-116](https://jira.trimble.tools/browse/FAB-116).
- Assembly *creation* mechanics (prefix + number, batch mode, Revit sync) — already covered by [FAB-112](https://jira.trimble.tools/browse/FAB-112), [FAB-314](https://jira.trimble.tools/browse/FAB-314), [FAB-315](https://jira.trimble.tools/browse/FAB-315).
- Auto-assigning ingested model elements to a placeholder Work Package during BOM/model ingestion (US-7 is a deferred placeholder; belongs under [FAB-195](https://jira.trimble.tools/browse/FAB-195)).

---

## Table of Contents

### Work Package ↔ Assembly assignment *(Proposed epic — child of FAB-114)*

1. [US-1: Add Assemblies & Loose Parts to an Existing Work Package (Edit mode)](#us-1-add-assemblies--loose-parts-to-an-existing-work-package-edit-mode)
2. [US-2: Create a Work Package with Concurrent Assembly & Loose-Part Selection](#us-2-create-a-work-package-with-concurrent-assembly--loose-part-selection)
3. [US-3: Pre-assign Loose Parts to a New Work Package by Area](#us-3-pre-assign-loose-parts-to-a-new-work-package-by-area)
4. [US-4: Auto-Inherit Parent Work Package when Creating Assemblies from Pre-Assigned Loose Parts](#us-4-auto-inherit-parent-work-package-when-creating-assemblies-from-pre-assigned-loose-parts)
5. [US-5: Manually Assign Work Package during Assembly Creation](#us-5-manually-assign-work-package-during-assembly-creation)
6. [US-6: Visualize Work Package Membership in the 3D Viewer](#us-6-visualize-work-package-membership-in-the-3d-viewer)

### Deferred — Model Ingestion

7. [US-7: Auto-Assign Ingested Model Elements to a Placeholder Work Package *(deferred / out of scope)*](#us-7-auto-assign-ingested-model-elements-to-a-placeholder-work-package-deferred--out-of-scope)

---

## Work Package ↔ Assembly assignment *(Proposed epic — child of FAB-114)*

> Attaches the model content (Assemblies + loose parts) that makes a Work Package executable on the shop floor. Covers edit-mode assignment, concurrent assignment during creation, loose-parts pre-assignment by area, auto-inherit on Assembly creation, manual override, and viewer-side visualization.
> **Goals supported:** content-level scope of a Work Package; visible WP ↔ Assembly linkage.
> **Related use cases:** WF1–WF6 of the extraction.
> **Jira Epic:** `New` — proposed child of [FAB-114](https://jira.trimble.tools/browse/FAB-114).

---

### US-1: Add Assemblies & Loose Parts to an Existing Work Package (Edit mode)

**Epic:** Work Package ↔ Assembly assignment *(Proposed — child of FAB-114)*
**Priority:** High
**Estimated Effort:** M
**Requirements:** N/A — proposed epic
**Video Reference:** `Work Package Assembly Assignments demo.mp4` 01:50 – 04:31
**Jira Ref:** `New`
**Jira Status:** `Draft`

**As a** Site Superintendent
**I want to** pick Assemblies and loose parts in the 3D viewer while editing an existing Work Package
**So that** I can populate the scope of a Work Package that was originally created as a name-only placeholder

**Functional Summary:**
From the Work Packages tab, the user opens the edit form on a placeholder Work Package (0 assemblies, 0 loose parts). The 3D viewer enters Work Package selection mode with other WPs' elements ghosted. The user toggles between individual and area selection, picks whole Assemblies and loose parts, and saves — the WP card updates its counts and the viewer colourizes the new members with the WP colour.

**Acceptance Criteria:**

- [ ] Clicking the Edit (pencil) icon on a Work Package card opens the Edit Work Package form above the Work Packages list, pre-populated with the WP's name, due date, status, description, colour and tags.
- [ ] On opening the form, the 3D viewer enters Work Package selection mode: elements owned by *other* Work Packages are rendered as ghosted / non-selectable; unassigned elements remain fully selectable.
- [ ] The selection-mode toggle in the viewer toolbar allows the user to switch between **Individual** and **Area** mode; previously selected elements persist across the toggle.
- [ ] Clicking an element that belongs to an unassigned Assembly in the viewer:
  - [ ] selects every element of that Assembly in the viewer
  - [ ] checks the Assembly's row in the form's "Assemblies" checklist
  - [ ] increases the form's "Selected assemblies" counter by 1
- [ ] Dragging an area over loose elements adds them to the form's "Loose elements" list and updates the "Loose element count" label.
- [ ] Clicking Save (or the ✔ header action) persists the edit: every checked Assembly is assigned via `assignAssemblyToWorkPackage`, every loose element is added via `addLoosePartsToWorkPackage`, the form closes, the card updates its assembly and loose-part counts, and the viewer colourizes the new members with the WP colour.
- [ ] Clicking Cancel discards all unsaved selections, closes the form, and restores the viewer to its previous visual state (no members highlighted, no counts changed).
- [ ] When an assembly is already owned by another WP, its row is not selectable in the form's checklist (prevents silent re-assignment from edit mode — reassignment belongs to a later story).

**Constraints:**
- Must preserve the per-section save capability already implemented (`onDetailsSubmitted`, `onAssembliesSubmitted`, `onLooseElementsSubmitted`) as an internal mechanism, but present a single "Save" to the user to match the demo.
- Must not break the existing `viewerStateMachine.applyVisualRules` behaviour when exiting edit mode.

**Dependencies:**
- [FAB-116](https://jira.trimble.tools/browse/FAB-116) (Work Package creation) — WPs must exist to be edited.
- [FAB-112](https://jira.trimble.tools/browse/FAB-112) (Defining assemblies) — Assemblies must exist to be assignable.

**DoR:**
- [ ] WP edit form exists with all detail fields.
- [ ] `assignAssemblyToWorkPackage` and `addLoosePartsToWorkPackage` facade actions wired.

**DoD:**
- [ ] Unit tests cover toggle / checklist sync / save.
- [ ] E2E test: placeholder WP → edit → add 8 assemblies + 35 loose parts → save → verify counts and colorization.

**Out of Scope:**
- Re-assigning an Assembly that already belongs to another WP (separate story).
- Bulk-moving all assemblies from one WP to another.

**Related Scenarios:** 1.1, 1.2, 1.3, 1.4, 1.5, 1.6

> **Implementation note:** `libs/fabui-design/viewer-3d/feature/src/lib/components/model-panel/work-packages-tab/` already implements most of this flow. Engineering work is mostly AC hardening (e.g. single "Save" framing) and test coverage — not green-field build.

---

### US-2: Create a Work Package with Concurrent Assembly & Loose-Part Selection

**Epic:** Work Package ↔ Assembly assignment *(Proposed — child of FAB-114)*
**Priority:** High
**Estimated Effort:** M
**Requirements:** N/A — proposed epic
**Video Reference:** `Work Package Assembly Assignments demo.mp4` 04:31 – 07:11
**Jira Ref:** `New`
**Jira Status:** `Draft`

**As a** Site Superintendent
**I want to** select Assemblies and loose parts in the 3D viewer while the Create Work Package form is open, and link them all with a single "Create" click
**So that** I can spin up a fully populated Work Package in one step instead of create-then-edit

**Functional Summary:**
From the Work Packages tab, the user clicks "Create New Work Package". The form opens above the list and the viewer enters WP creation mode. While the form is open the user picks assemblies and loose parts in the viewer; the form's checklists update live. Clicking Create persists the Work Package *and* applies every selection. The number suffix auto-bumps so the user can create the next WP without retyping the prefix.

**Acceptance Criteria:**

- [ ] Clicking "Create New Work Package" opens the form above the Work Packages list; the form's name prefix defaults to the most recently used prefix and the number auto-populates with the next sequential number for that prefix.
- [ ] The colour swatch defaults to the next unused WP colour (from `getNextWorkPackageColor`).
- [ ] On form open, the 3D viewer enters Work Package creation mode: elements owned by other WPs are ghosted; unassigned elements remain selectable.
- [ ] Selecting elements in the viewer while the form is open:
  - [ ] auto-checks any Assembly whose elements are in the selection
  - [ ] increments the "Loose elements" count for selected elements that don't belong to any Assembly
  - [ ] keeps those elements highlighted in the selection colour
- [ ] Clicking **Create** when the form shows a valid prefix + number (and zero or more assemblies / loose parts selected):
  - [ ] persists a new Work Package with name, colour, status, description, tags, end date, VDC due date, fabrication start date, workshop slug
  - [ ] assigns every checked Assembly to the new WP
  - [ ] adds every listed loose element to the new WP's loose-parts container
  - [ ] adds the card at the top of the Work Packages list with the correct counts
  - [ ] colourizes the new WP's members in the viewer
- [ ] After a successful Create, the number suffix auto-increments by 1 (preserving zero-padding: `002` → `003`, `9` → `10`, etc.) so the user can continue creating without retyping the prefix.
- [ ] After a successful Create, the non-identifying fields (assemblies, loose parts, description, tags, dates) reset; the prefix and bumped number remain.
- [ ] Clicking Cancel on an unsaved create discards both the WP and the pending assignments, and returns the viewer to its previous state.
- [ ] A success feedback toast (or equivalent) confirms creation with the new WP's name and colour.

**Constraints:**
- The current `WorkPackageCreateRequest` model does not include `assemblyIds` / `looseElementIds`; the UI applies them via follow-up actions after `createWorkPackageSuccess$`. From the user's perspective this must still feel atomic — if the WP create succeeds but the post-create assignments fail, a clear error must be shown and the partial state must be recoverable.

**Dependencies:**
- [FAB-116](https://jira.trimble.tools/browse/FAB-116) — WP create form exists.
- [FAB-112](https://jira.trimble.tools/browse/FAB-112) — Assemblies are selectable from viewer state.

**DoR:**
- [ ] `createWorkPackageSuccess$` emits with the new WP id.
- [ ] Viewer can enter `WorkPackageCreation` state with the assigned-element set.

**DoD:**
- [ ] E2E: no WP exists → Create "Storm L4002" with 9 assemblies + 35 loose parts in one flow → list shows the new card with `9 assemblies · 35 loose parts` and viewer colourizes them.
- [ ] Unit test: auto-number bumps across Create & Continue.

**Out of Scope:**
- Re-assigning already-owned Assemblies into the new WP (mirrors US-1 exclusion).
- Bulk import of assemblies from CSV / Revit into a new WP (handled in [FAB-117](https://jira.trimble.tools/browse/FAB-117)).

**Related Scenarios:** 2.1, 2.2, 2.3, 2.4, 2.5

> **Implementation note:** `work-packages-tab.component.ts::onFormCreated` + `applyAssignments` already implement this. AC 5.x (post-create failure recovery) is the remaining hardening work.

---

### US-3: Pre-assign Loose Parts to a New Work Package by Area

**Epic:** Work Package ↔ Assembly assignment *(Proposed — child of FAB-114)*
**Priority:** High
**Estimated Effort:** S
**Requirements:** N/A — proposed epic
**Video Reference:** `Work Package Assembly Assignments demo.mp4` 07:11 – 09:37
**Jira Ref:** `New`
**Jira Status:** `Draft`

**As a** Site Superintendent
**I want to** grab a whole area of loose parts in the 3D viewer and wrap them in a brand-new Work Package before any Assemblies are defined
**So that** I can scope a section of the building (e.g. the 4th-floor storm system) up front, and have my VDC Coordinator build Assemblies inside that scope afterwards

**Functional Summary:**
In an area of the model where Assemblies have not yet been defined, the user area-selects a region — e.g. 136 loose pipe parts. With the selection active, the user clicks "Create New Work Package". The form opens with the Assemblies checklist empty and the Loose elements count equal to the area-selection size. After naming ("Storm L4003") and clicking Create, the WP owns those loose parts. The viewer colourizes all 136 elements with the WP colour.

**Acceptance Criteria:**

- [ ] When the selection mode is **Area** and the user drags a rectangle over a region containing parts that are in no Assembly and no WP, all captured elements are added to the active viewer selection and the selection count displays the total (e.g. `136`).
- [ ] Clicking "Create New Work Package" while that area selection is active opens the create form with the selection preserved: Assemblies checklist empty, Loose elements count = selection size.
- [ ] The elements remain visually highlighted in the viewer while the form is open.
- [ ] Modifying the selection (adding or removing elements) updates the Loose elements count in the form in real time.
- [ ] Clicking Create persists a new WP whose card shows `0 assemblies · N loose parts` and whose members are all added via `addLoosePartsToWorkPackage(wpId, ids)`.
- [ ] The viewer colourizes the N loose elements with the new WP's colour immediately after create.
- [ ] If the user's area selection accidentally includes elements that belong to existing Assemblies or WPs, those elements are excluded from the loose-parts assignment (they become Assembly-picks under US-2 instead, or are ghosted if already in another WP).

**Constraints:**
- Must reuse the same Create form as US-2; no separate "loose-only" form.
- Large-area selections (several hundred parts) must complete without noticeable UI stall; flagged as a perf requirement for test.

**Dependencies:** US-2 (shared create flow), [FAB-116](https://jira.trimble.tools/browse/FAB-116).

**DoR:**
- [ ] Area-select viewer affordance exists and emits element ids.
- [ ] `addLoosePartsToWorkPackage` action supported.

**DoD:**
- [ ] E2E: select 136 parts by area → Create "Storm L4003" → list shows `0 assemblies · 136 loose parts` and viewer recolours 136 elements.

**Out of Scope:**
- Pre-assigning *Assemblies* (covered by US-2).
- Splitting a WP's loose-parts container into sub-groups (not in the demo).

**Related Scenarios:** 3.1, 3.2, 3.3, 3.4

> **Implementation note:** This is a degenerate case of US-2 (empty `assemblyIds`, non-empty `looseElementIds`). Already supported by current code; primary work is AC documentation and test coverage.

---

### US-4: Auto-Inherit Parent Work Package when Creating Assemblies from Pre-Assigned Loose Parts

**Epic:** Work Package ↔ Assembly assignment *(Proposed — child of FAB-114)*
**Priority:** High
**Estimated Effort:** M
**Requirements:** N/A — proposed epic
**Video Reference:** `Work Package Assembly Assignments demo.mp4` 09:37 – 11:01
**Jira Ref:** `New`
**Jira Status:** `Draft`

**As a** VDC Coordinator
**I want to** have the parent Work Package pre-selected in the Create Assembly form whenever the loose parts I picked already belong to one
**So that** I can batch-create Assemblies inside a pre-scoped Work Package without manually picking the WP every time (and without accidentally losing the linkage)

**Functional Summary:**
When a VDC Coordinator selects loose parts in the viewer that already belong to a Work Package (via US-3), the Create Assembly form's Work Package dropdown opens already defaulted to that WP with an explicit "(auto-assigned)" suffix. Creating the Assembly inherits the WP; the loose parts promote out of the WP's loose-parts container and into the new Assembly under the WP. The form resets for "Create & Continue" with the dropdown still pointing at the inherited WP, supporting rapid batch creation.

**Acceptance Criteria:**

- [ ] When the Create Assembly form opens and the current viewer selection consists of loose parts that all belong to the same Work Package:
  - [ ] the Work Package dropdown is visible (its visibility gate is `workPackages().length > 0`)
  - [ ] its selected value is that Work Package
  - [ ] the selected option label is rendered with the suffix **(auto-assigned)** (e.g. `Storm L4003 (auto-assigned)`)
  - [ ] the "(auto-assigned)" suffix disappears as soon as the user manually changes the dropdown to any other value
- [ ] When the selection contains loose parts from **multiple** Work Packages, the dropdown does **NOT** auto-select any value; it stays on "None" and a warning is shown informing the user that the selection spans multiple Work Packages.
- [ ] Clicking **Create & Continue** while the auto-inherited WP is selected:
  - [ ] persists a new Assembly with `workPackageId` set to the inherited WP
  - [ ] removes the Assembly's element ids from the WP's loose-parts container
  - [ ] increments the WP card's assembly count and decrements its loose-parts count
  - [ ] shows the new Assembly under the WP card in the Work Packages tab
- [ ] After **Create & Continue** succeeds:
  - [ ] the form resets (name number bumped, selection cleared) and the WP dropdown remains on the inherited WP
  - [ ] the inherited-WP auto-population reapplies on the next selection that still lies within that WP
- [ ] If the user overrides the dropdown to "None", the Assembly is created with no `workPackageId`; the loose parts still leave the original WP's loose-parts container (because they became Assembly members), and the WP's loose-parts count is decremented accordingly.
- [ ] If the user overrides the dropdown to a *different* WP, the new Assembly is assigned to that WP; the original WP's loose-parts count decrements and the destination WP's assembly count increments.
- [ ] The auto-inheritance logic must honour a `userSetWorkPackage` flag — once the user has manually set the dropdown, subsequent selection changes must not silently overwrite their choice.

**Constraints:**
- The `(auto-assigned)` suffix must be on the label only (not the value), so form persistence remains a plain WP id.
- Performance: the auto-detection effect runs on every selection change; must not trigger viewer-level recomputations more than once per selection event.

**Dependencies:**
- US-3 (loose-parts-only WP must exist to inherit from).
- [FAB-112](https://jira.trimble.tools/browse/FAB-112) (Assembly creation form).

**DoR:**
- [ ] `loosePartToWorkPackageMap$` emits `Record<elementId, workPackageId>` from the facade.
- [ ] Assembly form exposes a `workPackages` input and `loosePartToWpMap` input.

**DoD:**
- [ ] Unit tests cover: single-WP auto-select, multi-WP warning, manual override, user-set guard.
- [ ] E2E: Storm L4003 with 136 loose parts → open Assembly form → verify dropdown auto-set to "Storm L4003 (auto-assigned)" → Create & Continue → form keeps WP, loose-parts count decreases, assembly count increases.

**Out of Scope:**
- Auto-inheriting when loose parts span multiple WPs (explicitly NOT auto-inherited — user must decide).
- Auto-inheriting for Assemblies that already exist and are being edited (edit flow belongs to [FAB-112](https://jira.trimble.tools/browse/FAB-112)).

**Related Scenarios:** 4.1, 4.2, 4.3, 4.4, 4.5

> **Implementation note:** The assembly form (`assembly-form.component.ts`) already implements `loosePartToWpMap`, the `userSetWorkPackage` guard, and the `(auto-assigned)` label suffix. The multi-WP warning (AC 2) currently lives on the parent `assemblies-tab` (`wpConflictWarning` signal). The recording does not describe the suffix — it is a UX enhancement the demo implicitly shipped with.

---

### US-5: Manually Assign Work Package during Assembly Creation

**Epic:** Work Package ↔ Assembly assignment *(Proposed — child of FAB-114)*
**Priority:** High
**Estimated Effort:** S
**Requirements:** N/A — proposed epic
**Video Reference:** `Work Package Assembly Assignments demo.mp4` 11:01 – 12:13
**Jira Ref:** `New`
**Jira Status:** `Draft`

**As a** VDC Coordinator
**I want to** pick a Work Package from a dropdown in the Create Assembly form when the elements I selected do **not** have a pre-assigned Work Package
**So that** I can link Assemblies to existing Work Packages without having to open the Work Packages tab and re-edit afterwards

**Functional Summary:**
In an area with no Work Package assignment yet, the VDC Coordinator selects elements and opens the Create Assembly form. The Work Package dropdown defaults to "None" but lists every existing WP in the project. The user picks one (e.g. "Storm L4003"), names the Assembly, and clicks Create & Continue. The dropdown remains on "Storm L4003" for subsequent Create & Continue iterations, enabling rapid batch assignment of multiple assemblies to the same WP.

**Acceptance Criteria:**

- [ ] When the Create Assembly form opens with a selection that contains **no** loose-part-to-WP mappings and **no** already-assigned Assemblies:
  - [ ] the Work Package dropdown is visible (gated on `workPackages().length > 0`)
  - [ ] the dropdown's selected value is "None"
  - [ ] no option label bears the `(auto-assigned)` suffix
- [ ] Opening the dropdown shows one entry per existing Work Package, with `None` always present as the first option.
- [ ] Selecting a Work Package updates the dropdown value and sets the internal `userSetWorkPackage` flag so subsequent auto-detection will not silently overwrite it.
- [ ] Clicking Create & Continue with a manually chosen WP:
  - [ ] persists the new Assembly with `AssemblyCreateRequest.workPackageId` = chosen WP id
  - [ ] shows the new Assembly under that WP in the Work Packages tab
  - [ ] the WP card's assembly count increments
- [ ] After Create & Continue with a manually chosen WP, the dropdown keeps that WP selected so the user can batch multiple assemblies into the same WP without repicking.
- [ ] If the user keeps the dropdown on "None" and clicks Create & Continue, the Assembly is persisted with no `workPackageId`; it appears only in the Assemblies tab and not under any WP card.
- [ ] When the project has **zero** Work Packages, the dropdown is hidden entirely (no "None-only" affordance), and Assemblies are created without a WP link. This matches the current `@if (workPackages().length > 0)` gate.

**Constraints:**
- Must use the same dropdown component as US-4 (`modus-wc-select`); only the default value differs.
- No separate "advanced" assembly-creation UI path — this is the default behaviour whenever the WP dropdown is visible.

**Dependencies:**
- [FAB-112](https://jira.trimble.tools/browse/FAB-112) (Assembly creation form must exist and accept `workPackageId`).

**DoR:**
- [ ] `AssemblyCreateRequest.workPackageId` supported end-to-end.
- [ ] Assembly form's `selectedWorkPackageId` signal wired to the dropdown.

**DoD:**
- [ ] Unit test: no loose-parts-to-WP map → dropdown defaults to None.
- [ ] E2E: user picks "Storm L4003" for three consecutive assemblies via Create & Continue → all three appear under the L4003 card.

**Out of Scope:**
- Creating a **new** WP from inside the Assembly form (user must create the WP first via US-2 / US-3).
- Searching / filtering inside the WP dropdown (future UX polish if the list exceeds ~25 items).

**Related Scenarios:** 5.1, 5.2, 5.3, 5.4

> **Implementation note:** Already fully implemented in `assembly-form.component.ts` (`workPackageOptions`, `onWorkPackageChange`, `userSetWorkPackage` guard). Story exists mainly to formalise the "manual pick" flow as a testable deliverable and to document the "0 WPs → hidden dropdown" behaviour.

---

### US-6: Visualize Work Package Membership in the 3D Viewer

**Epic:** Work Package ↔ Assembly assignment *(Proposed — child of FAB-114)*
**Priority:** Medium
**Estimated Effort:** S
**Requirements:** N/A — proposed epic
**Video Reference:** `Work Package Assembly Assignments demo.mp4` 12:13 – 13:40
**Jira Ref:** `New`
**Jira Status:** `Draft`

**As a** Site Superintendent
**I want to** colourize every element in the 3D viewer by its parent Work Package
**So that** I can instantly see the scope of each WP, spot missing assignments, and verify that every element ended up in the right WP before releasing to the shop

**Functional Summary:**
The user toggles "Colorize by Work Package" in the viewer's colourize toolbar. Every element that belongs to any WP is rendered in that WP's colour; unassigned elements fall back to the default / neutral. Counts on the Work Packages cards match what is visible. Clicking a specific card enters Focus mode where only that WP's members are coloured and the rest are ghosted.

**Acceptance Criteria:**

- [ ] Selecting "Work Package" in the viewer's colourize toolbar changes the viewer colour mode to `colorByMode = 'workPackage'`.
- [ ] In this mode every element that has a `workPackageId` (either via its Assembly or via a loose-parts bucket) is rendered in that WP's `workPackageColor`; elements with no WP assignment use the default / neutral colour.
- [ ] The Work Packages list displays a coloured swatch on each card matching the colour used in the viewer.
- [ ] Each card displays the WP's current `Assembly count` and `Loose-parts count`, both of which update live when an edit or create from US-1/US-2/US-3/US-4 succeeds.
- [ ] Clicking a WP card while colourize-by-WP is active enters **Work Package Focus** mode: only that WP's elements remain fully coloured; all other elements are ghosted / decolorized.
- [ ] A breadcrumb / Close control exits Focus mode and restores the full colourize-by-WP view (no card-click needed twice if the user uses the explicit control).
- [ ] Toggling the colourize toolbar back to "Default" (or any non-WP mode) removes the WP colouring without losing assignments.
- [ ] If no Work Packages exist in the project, the "Colorize by Work Package" option is still present but selecting it produces a neutral view (no error).

**Constraints:**
- Must not re-fetch data from the server; colourize-by-WP is a client-side visual mode.
- The WP colours used in the viewer and on the cards must be identical (no mode-specific palette drift).

**Dependencies:**
- US-1 and/or US-2 or US-3 must have populated at least one WP for the visualization to be meaningful.
- `ViewerStateMachineService.applyVisualRules()` supports the `workPackage` colour mode.

**DoR:**
- [ ] Colourize toolbar has a "Work Package" option.
- [ ] WP card component accepts a colour swatch.

**DoD:**
- [ ] Visual regression test: toggle colourize-by-WP on a project with two WPs → two colours visible; unassigned elements neutral.
- [ ] E2E: click a card → Focus mode engages; click Close → Focus mode exits; counts on both cards unchanged.

**Out of Scope:**
- Changing the WP colour from the viewer (handled on the WP card / edit form).
- Multi-WP selection colour blending.

**Related Scenarios:** 6.1, 6.2, 6.3

> **Implementation note:** Already supported via `ViewerStateMachineService.applyVisualRules()` with the WP colorizer and `focusWorkPackage`. Story formalises AC and ensures parity between the card swatch and the viewer colour.

---

## Deferred — Model Ingestion

### US-7: Auto-Assign Ingested Model Elements to a Placeholder Work Package *(deferred / out of scope)*

**Epic:** Basic model ingestion *(existing — [FAB-195](https://jira.trimble.tools/browse/FAB-195))*
**Priority:** Low (deferred)
**Estimated Effort:** TBD (requires separate discovery)
**Requirements:** N/A — to be defined under the model-ingestion epic
**Video Reference:** `Work Package Assembly Assignments demo.mp4` 13:40 – end
**Jira Ref:** `New` *(deferred, not to be created as part of this epic)*
**Jira Status:** `Draft`

**As a** VDC Coordinator ingesting a Revit / Corsa model for the first time
**I want to** have every ingested element tentatively assigned to a placeholder Work Package
**So that** no element is accidentally lost in a "limbo" state, and my Site Superintendent can split the placeholder into real Work Packages later using the flows in US-1 – US-5

**Functional Summary:** *(placeholder — not in current scope)*
During BOM / model ingestion, the system proposes or auto-creates a placeholder Work Package (e.g. `Unassigned — ${modelName}`) and tentatively links every ingested element to it as loose parts. Downstream, the team uses US-1 / US-2 / US-3 to split the placeholder into real Work Packages.

**Acceptance Criteria:** *(to be defined during model-ingestion epic)*

- [ ] (TBD) Ingestion creates or proposes a placeholder WP with a predictable name.
- [ ] (TBD) Every ingested element is linked to the placeholder as a loose part.
- [ ] (TBD) User can opt out of auto-assignment and ingest without creating a placeholder.

**Related Scenarios:** 7.1

> **Implementation note:** Ian explicitly flagged this as "a follow-on piece of work" (13:40+) and not part of the current demo's deliverable. Captured here only to preserve intent — **do not include in the FAB-114 child epic**. When [FAB-195](https://jira.trimble.tools/browse/FAB-195) is picked up, this story can be moved into that epic and fleshed out.

---

## Summary

| # | User Story | Epic | Persona | Priority | Scenarios | Jira Ref | Jira Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| US-1 | Add Assemblies & Loose Parts to an Existing WP (Edit mode) | WP ↔ Assembly assignment *(Proposed)* | Site Superintendent | High | 6 | New | Draft |
| US-2 | Create WP with Concurrent Assembly & Loose-Part Selection | WP ↔ Assembly assignment *(Proposed)* | Site Superintendent | High | 5 | New | Draft |
| US-3 | Pre-assign Loose Parts to a New WP by Area | WP ↔ Assembly assignment *(Proposed)* | Site Superintendent | High | 4 | New | Draft |
| US-4 | Auto-Inherit Parent WP when Creating Assemblies from Pre-Assigned Loose Parts | WP ↔ Assembly assignment *(Proposed)* | VDC Coordinator | High | 5 | New | Draft |
| US-5 | Manually Assign WP during Assembly Creation | WP ↔ Assembly assignment *(Proposed)* | VDC Coordinator | High | 4 | New | Draft |
| US-6 | Visualize WP Membership in the 3D Viewer | WP ↔ Assembly assignment *(Proposed)* | Site Superintendent | Medium | 3 | New | Draft |
| US-7 | Auto-Assign Ingested Model Elements to a Placeholder WP *(deferred)* | Basic model ingestion (FAB-195) | VDC Coordinator | Low | 1 | New (deferred) | Draft |
| **Total** | | | | | **28** | | |

### Epic Coverage

| Epic | Layer | Source | Jira Epic | Stories | Total Scenarios | Priority Breakdown |
| --- | --- | --- | --- | --- | --- | --- |
| Work Package ↔ Assembly assignment | Foundation | Proposed (child of FAB-114) | New | US-1, US-2, US-3, US-4, US-5, US-6 | 27 | 5 High, 1 Medium |
| Basic model ingestion | Deferred | Existing | FAB-195 | US-7 *(deferred, do not create)* | 1 | 1 Low |

> **Proposed epic rationale:** The demo explicitly focuses on the content-level linkage between Work Packages and the Assemblies / loose parts they own. [FAB-116](https://jira.trimble.tools/browse/FAB-116) (Defining WPs) covers WP metadata. [FAB-112](https://jira.trimble.tools/browse/FAB-112) / [FAB-314](https://jira.trimble.tools/browse/FAB-314) / [FAB-315](https://jira.trimble.tools/browse/FAB-315) cover Assembly creation. [FAB-121](https://jira.trimble.tools/browse/FAB-121) ("Work package content") is a candidate parent for some of these stories — review with the product owner whether this proposed epic should sit as a child of FAB-114, FAB-121, or merge with one of them. Recommended for review.

### Requirements Traceability

*(Traceability deferred — no FRD with REQ-XX references exists for this feature yet. A future FRD for "Work Package ↔ Assembly assignment" should be authored and this table back-filled.)*

---

## Personas

### Site Superintendent (SS)

- **Role:** Determines how assemblies are grouped and Work Packages are structured; plans fabrication delivery for optimal field installation. May also perform 3D model spooling directly.
- **Primary Goals in this epic:** Scope Work Packages by area; validate that every element is in the right WP before release to shop.
- **Key Features (this epic):** US-1 (edit-mode assignment), US-2 (create with concurrent assignment), US-3 (pre-assign by area), US-6 (visualize membership).

### VDC Coordinator (VDC)

- **Role:** Translates 2D designs into 3D models, manages design changes. Executes assembly definition and spooling in the 3D viewer, often under Site Superintendent direction.
- **Primary Goals in this epic:** Turn a pre-scoped Work Package (lots of loose parts) into clean Assemblies efficiently, without re-picking the WP each time.
- **Key Features (this epic):** US-4 (auto-inherit), US-5 (manual pick when no pre-assignment).

---

## Priority Guidelines

| Priority | Meaning in this epic |
|---|---|
| High | Blocks the primary demo workflow — a user cannot go from "name-only WP" to "shop-ready WP" without it. |
| Medium | Visualisation / validation sugar. Not blocking, but strongly requested to avoid silent mis-assignment. |
| Low | Deferred — handled by a different epic family. |

---

**Template Version:** 3.1
**Last Updated:** April 2026
**Reference:** `docs/guides/WORKFLOW_EXTRACTION_PROCESS.md`
**Jira Integration:** `docs/reference/JIRA_EPIC_MAP.md` — update with the new epic once approved. Use `/publish` to push accepted stories to Jira.
