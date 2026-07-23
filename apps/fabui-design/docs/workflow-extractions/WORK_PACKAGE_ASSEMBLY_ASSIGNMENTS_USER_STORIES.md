# Work Package ↔ Assembly Assignments User Stories

**Generated From:** `workflow-extractions/WORK_PACKAGE_ASSEMBLY_ASSIGNMENTS_WORKFLOW_EXTRACTION.md`
**Date:** 2026-04-24 _(updated)_
**Total Scenarios:** 24 active
**User Stories:** 4 active (original US-3 merged into US-2; former US-5 renumbered to US-3)
**Source Recording:** `Work Package Assembly Assignments demo.mp4` (Ian Struthers, 2026-04-16 11:27 BST)

> **Output Location:** `apps/fabui-design/docs/workflow-extractions/WORK_PACKAGE_ASSEMBLY_ASSIGNMENTS_USER_STORIES.md`

---

## Epic Context

**Proposed Epic:** Work Package ↔ Assembly assignment _(New — child of [FAB-114](https://jira.trimble.tools/browse/FAB-114) "Work package creation in isolation")_

**Problem:** Work Packages today are created with a name, dates, tags and a workshop but they are not yet linked to the model content (Assemblies and loose parts) that make up their fabrication scope. The [FAB-114](https://jira.trimble.tools/browse/FAB-114) ("creation in isolation") and [FAB-116](https://jira.trimble.tools/browse/FAB-116) (defining WPs) work closes the naming/metadata gap; this epic closes the _content_ gap so a Work Package is actually usable on the shop floor.

**Goals:**

- Make it possible to attach Assemblies and loose parts to a Work Package — either during creation or afterwards via edit.
- Make it natural to group loose parts first (by area) and turn them into Assemblies later, with the parent Work Package inherited automatically.
- Make Work Package membership visible in the 3D viewer so Site Superintendents and VDC Coordinators can validate scope without opening a spreadsheet.

**Success Metrics:**

- A Site Superintendent can go from a placeholder Work Package to a fully populated one (assemblies + loose parts) without leaving the 3D Viewer page.
- A VDC Coordinator can create N assemblies inside a pre-scoped Work Package without having to re-pick the Work Package N times.
- Every element that belongs to a Work Package is visually traceable to that Work Package in the viewer.

**Out of Scope (this epic):**

- Work Package _creation_ fields (name, dates, tags, status, workshop) — already covered by [FAB-116](https://jira.trimble.tools/browse/FAB-116).
- Assembly _creation_ mechanics (prefix + number, batch mode, Revit sync) — already covered by [FAB-112](https://jira.trimble.tools/browse/FAB-112), [FAB-314](https://jira.trimble.tools/browse/FAB-314), [FAB-315](https://jira.trimble.tools/browse/FAB-315).
- Auto-assigning ingested model elements to a placeholder Work Package during BOM/model ingestion (belongs under [FAB-195](https://jira.trimble.tools/browse/FAB-195)).
- Viewer visualisation of WP membership (colourize by WP, Focus mode, live card counts) — deferred to a future iteration.
- Inline Assembly create/edit from the expanded WP card — deferred to a future iteration.

---

## Table of Contents

### Work Package ↔ Assembly assignment _(Proposed epic — child of FAB-114)_

1. [US-1: Add Assemblies & Loose Parts to an Existing Work Package (Edit mode)](#us-1-add-assemblies--loose-parts-to-an-existing-work-package-edit-mode)
2. [US-2: Create a Work Package with Concurrent Assembly & Loose-Part Selection](#us-2-create-a-work-package-with-concurrent-assembly--loose-part-selection)
3. [US-3: Manually Assign Work Package during Assembly Creation](#us-3-manually-assign-work-package-during-assembly-creation)
4. [US-4: Auto-Inherit Parent Work Package when Creating Assemblies from Pre-Assigned Loose Parts](#us-4-auto-inherit-parent-work-package-when-creating-assemblies-from-pre-assigned-loose-parts)

---

## Work Package ↔ Assembly assignment _(Proposed epic — child of FAB-114)_

> Attaches the model content (Assemblies + loose parts) that makes a Work Package executable on the shop floor. Covers edit-mode assignment, concurrent assignment during creation (including the loose-parts-only path, merged into US-2), manual WP assignment during Assembly creation, and auto-inherit on Assembly creation.
> **Goals supported:** content-level scope of a Work Package; visible WP ↔ Assembly linkage.
> **Related use cases:** WF1–WF6 of the extraction.
> **Jira Epic:** `New` — proposed child of [FAB-114](https://jira.trimble.tools/browse/FAB-114).

---

### US-1: Add Assemblies & Loose Parts to an Existing Work Package (Edit mode)

**Epic:** Work Package ↔ Assembly assignment _(Proposed — child of FAB-114)_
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

- [ ] Clicking the Edit (pencil) icon on a Work Package card opens the Edit Work Package form above the Work Packages list, pre-populated with the WP's name, due date, status, description, and tags. The **colour is displayed as a read-only swatch + hex value** (auto-assigned from the project palette; not editable in the form).
- [ ] On opening the form, the 3D viewer enters Work Package selection mode:
  - [ ] elements owned by _other_ Work Packages are rendered as ghosted / non-selectable
  - [ ] unassigned elements remain fully selectable
  - [ ] Unassigned assemblies are colored as per their assignment and remain fully selectable
- [ ] The selection-mode toggle in the viewer toolbar allows the user to switch between **Individual**, **Area**, **End-to-end** ([FAB-328](https://jira.trimble.tools/browse/FAB-328)), and **Sequential Part** ([FAB-329](https://jira.trimble.tools/browse/FAB-329)) modes; previously selected elements persist across the toggle.
- [ ] Clicking an element that belongs to an unassigned Assembly in the viewer:
  - [ ] selects every element of that Assembly in the viewer
  - [ ] adds the Assembly as a new row in the form's **Assemblies** additive list (duplicate additions are ignored)
  - [ ] updates the form's "Selected assemblies" counter to reflect the current total
- [ ] Selecting loose elements adds them to the form's "Loose elements" list and updates the "Loose element count" label.
- [ ] Clicking Save (or the ✔ header action) persists the edit: every checked Assembly is assigned via `assignAssemblyToWorkPackage`, every loose element is added via `addLoosePartsToWorkPackage`, the form closes, the card updates its assembly and loose-part counts, and the viewer colourizes the new members with the WP colour.
- [ ] A success toast confirms the WP has been updated.
- [ ] Clicking Cancel discards all unsaved selections, closes the form, and restores the viewer to its previous visual state (no members highlighted, no counts changed).

**Constraints:**

- Must preserve the per-section save capability already implemented (`onDetailsSubmitted`, `onAssembliesSubmitted`, `onLooseElementsSubmitted`) as an internal mechanism, but present a single "Save" to the user to match the demo.
- Must not break the existing `viewerStateMachine.applyVisualRules` behaviour when exiting edit mode.
- **API contract:** `assignAssemblyToWorkPackage` and `addLoosePartsToWorkPackage` must be called through the NgRx facade — no direct API calls from the component. If the persistence layer changes these action signatures, the facade contract must be versioned accordingly.

**Dependencies:**

- [FAB-116](https://jira.trimble.tools/browse/FAB-116) (Work Package creation) — WPs must exist to be edited.
- [FAB-112](https://jira.trimble.tools/browse/FAB-112) (Defining assemblies) — Assemblies must exist to be assignable.
- [FAB-328](https://jira.trimble.tools/browse/FAB-328) (End-to-end selection mode) — required for the full selection-mode toggle AC.
- [FAB-329](https://jira.trimble.tools/browse/FAB-329) (Sequential Part selection mode) — required for the full selection-mode toggle AC.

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
>
> **2026-04-24 update:** WP colour in the form is now a read-only display (`div.wp-color-display` with a colour swatch and hex label); the editable colour picker was removed. Colour is assigned automatically from `getNextWorkPackageColor` and is not user-adjustable from the edit form.

---

### US-2: Create a Work Package with Concurrent Assembly & Loose-Part Selection

**Epic:** Work Package ↔ Assembly assignment _(Proposed — child of FAB-114)_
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
From the Work Packages tab, the user clicks "Create New Work Package". The form opens above the list and the viewer enters WP creation mode. While the form is open the user picks assemblies and loose parts in the viewer using any supported selection mode; the form's additive lists update live. Clicking Create persists the Work Package _and_ applies every selection.

A second path through this story covers the loose-parts-only case: in a zone where no Assemblies have been defined yet, the user area-selects a region of loose pipe parts (e.g. 136 elements), then clicks "Create New Work Package". The form opens with the Assemblies list empty and the Loose elements count pre-populated from the selection. After naming the WP and clicking Create, those loose parts are owned by the new WP and the viewer colourizes all selected elements with the WP colour. This is a degenerate case of the main flow (empty `assemblyIds`, non-empty `looseElementIds`) — no separate UI path is required.

**Acceptance Criteria:**

- [ ] Clicking "Create New Work Package" opens the form above the Work Packages list; the form's name prefix defaults to the most recently used prefix and the number auto-populates with the next sequential number for that prefix.
- [ ] The colour swatch defaults to the next unused WP colour (from `getNextWorkPackageColor`) and is **displayed as a read-only swatch + hex value** — the user cannot change it from the create form. Colour assignment is automatic.
- [ ] On form open, the 3D viewer enters Work Package creation mode:
  - [ ] elements owned by other WPs are ghosted
  - [ ] unassigned elements remain selectable
  - [ ] Unassigned assemblies are colored as per their assignment and remain fully selectable
- [ ] The selection-mode toggle in the viewer toolbar allows switching between **Individual**, **Area**, **End-to-end** ([FAB-328](https://jira.trimble.tools/browse/FAB-328)), and **Sequential Part** ([FAB-329](https://jira.trimble.tools/browse/FAB-329)) modes; previously selected elements persist across the toggle.
- [ ] Selecting elements in the viewer while the form is open:
  - [ ] adds any Assembly (whose elements are in the selection) as a new row in the form's **Assemblies** additive list (duplicate additions are ignored)
  - [ ] increments the "Loose elements" count for selected elements that don't belong to any Assembly
  - [ ] keeps those elements highlighted in the selection colour
- [ ] When the selection contains **only** loose parts (no Assembly members) the form opens with the Assemblies list empty and the Loose elements count equal to the selection size; clicking Create produces a WP with `0 assemblies · N loose parts` and colourizes all N elements with the WP colour.
- [ ] Clicking **Create** when the form shows a valid prefix + number (and zero or more assemblies / loose parts selected):
  - [ ] persists a new Work Package with name, colour, status, description, tags, end date, VDC due date, fabrication start date, workshop slug
  - [ ] assigns every checked Assembly to the new WP
  - [ ] adds every listed loose element to the new WP's loose-parts container
  - [ ] adds the card at the top of the Work Packages list with the correct counts
  - [ ] colourizes the new WP's members in the viewer
- [ ] Clicking Cancel on an unsaved create discards both the WP and the pending assignments, and returns the viewer to its previous state.
- [ ] A success toast confirms creation with the new WP's name.

**Constraints:**

- The current `WorkPackageCreateRequest` model does not include `assemblyIds` / `looseElementIds`; the UI applies them via follow-up actions after `createWorkPackageSuccess$`. From the user's perspective this must still feel atomic — if the WP create succeeds but the post-create assignments fail, a clear error must be shown and the partial state must be recoverable.
- The auto-assigned colour swatch **must be visible** in the Create form at the point the form opens (not only after save). This gives the user a preview of how the WP will appear in the viewer.
- Must reuse the same Create form as the loose-parts-only path; no separate "loose-only" form.
- Large-area selections (several hundred parts) must complete without noticeable UI stall; flagged as a performance requirement for test.

**Dependencies:**

- [FAB-116](https://jira.trimble.tools/browse/FAB-116) — WP create form exists.
- [FAB-112](https://jira.trimble.tools/browse/FAB-112) — Assemblies are selectable from viewer state.
- [FAB-328](https://jira.trimble.tools/browse/FAB-328) (End-to-end selection mode) — required for full selection-mode toggle AC.
- [FAB-329](https://jira.trimble.tools/browse/FAB-329) (Sequential Part selection mode) — required for full selection-mode toggle AC.

**DoR:**

- [ ] `createWorkPackageSuccess$` emits with the new WP id.
- [ ] Viewer can enter `WorkPackageCreation` state with the assigned-element set.

**DoD:**

- [ ] E2E: no WP exists → Create "Storm L4002" with 9 assemblies + 35 loose parts in one flow → list shows the new card with `9 assemblies · 35 loose parts` and viewer colourizes them.
- [ ] E2E (loose-only path): area-select 136 loose parts → Create "Storm L4003" → list shows `0 assemblies · 136 loose parts` and viewer colourizes all 136 elements.
- [ ] Unit test: auto-number increments correctly (zero-padding preserved: `002` → `003`, `9` → `10`).

**Out of Scope:**

- Re-assigning already-owned Assemblies into the new WP (mirrors US-1 exclusion).
- Bulk import of assemblies from CSV / Revit into a new WP (handled in [FAB-117](https://jira.trimble.tools/browse/FAB-117)).

**Related Scenarios:** 2.1, 2.2, 2.3, 2.4, 2.5, 3.1, 3.2, 3.3, 3.4

> **Implementation note:** `work-packages-tab.component.ts::onFormCreated` + `applyAssignments` already implement this flow. The loose-parts-only path (scenarios 3.x) is a degenerate case — `assemblyIds` empty, `looseElementIds` non-empty — already supported by current code; primary work is AC documentation and test coverage. AC 5.x (post-create failure recovery) is the remaining hardening work.
>
> **2026-04-24 update:** WP colour in the form is read-only; the colour picker was removed in favour of an auto-assigned palette colour (see US-1 note).

---

### US-3: Manually Assign Work Package during Assembly Creation

**Epic:** Work Package ↔ Assembly assignment _(Proposed — child of FAB-114)_
**Priority:** High
**Estimated Effort:** S
**Requirements:** N/A — proposed epic
**Video Reference:** `Work Package Assembly Assignments demo.mp4` 11:01 – 12:13
**Jira Ref:** `New`
**Jira Status:** `Draft`

**As a** Site Superintendent
**I want to** pick a Work Package from a dropdown in the Create Assembly form when the elements I selected do **not** have a pre-assigned Work Package
**So that** I can link Assemblies to existing Work Packages without having to open the Work Packages tab and re-edit afterwards

**Functional Summary:**
In an area with no Work Package assignment yet, the Site Superintendent selects elements and opens the Create Assembly form. The Work Package dropdown defaults to "None" and initially lists only WPs in **Draft** status; WPs in other statuses can still be found by typing in the filter. The user picks one (e.g. "Storm L4003"), names the Assembly, and clicks Create & Continue. The dropdown remains on "Storm L4003" for subsequent Create & Continue iterations, enabling rapid batch assignment of multiple assemblies to the same WP.

**Acceptance Criteria:**

- [ ] When the Create Assembly form opens with a selection that contains **no** loose-part-to-WP mappings and **no** already-assigned Assemblies:
  - [ ] the Work Package dropdown is visible (gated on `workPackages().length > 0`)
  - [ ] the dropdown's selected value is "None"
  - [ ] no option label bears the `(auto-assigned)` suffix
- [ ] The dropdown's initial list shows only Work Packages in **Draft** status. WPs in other statuses (locked, released, etc.) are not shown by default but remain discoverable by typing in the filter. `None` is always present as the first option.
- [ ] An **info icon** (ℹ) is displayed next to the dropdown/search box; hovering over it shows a tooltip explaining that the list defaults to Draft WPs and that WPs in other statuses can be found by typing their name.
- [ ] the dropdown supports **type-ahead filtering** by WP name so the user can narrow the list without scrolling.
  - [ ] Search should support partial match filtering (e.g. "L1" would filter both _L1-HWS_ and _HWS-L1A_)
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

- Creating a **new** WP from inside the Assembly form (user must create the WP first via US-2).

**Related Scenarios:** 3.1, 3.2, 3.3, 3.4

> **Implementation note:** Already fully implemented in `assembly-form.component.ts` (`workPackageOptions`, `onWorkPackageChange`, `userSetWorkPackage` guard). Story exists mainly to formalise the "manual pick" flow as a testable deliverable and to document the "0 WPs → hidden dropdown" behaviour.
>
> **2026-04-24 update:** The Work Package autocomplete now surfaces suggestions on focus and includes a clear button (see US-4 note). The Prefix autocomplete also gains the same `showMenuOnFocus` behaviour so recently used prefixes appear immediately without requiring typing.
>
> **Design decision (Pablo / Christian, 2026-04-24):** The dropdown initial list is scoped to **Draft** WPs only (not all editable WPs). WPs in other statuses remain searchable via type-ahead so users are never blocked from picking them. The list does **not** display WP status as a column — agreed to be noise given the Draft-only default. Instead, an info icon next to the field explains the filtering on hover (Christian's suggestion).

---

### US-4: Auto-Inherit Parent Work Package when Creating Assemblies from Pre-Assigned Loose Parts

**Epic:** Work Package ↔ Assembly assignment _(Proposed — child of FAB-114)_
**Priority:** High
**Estimated Effort:** M
**Requirements:** N/A — proposed epic
**Video Reference:** `Work Package Assembly Assignments demo.mp4` 09:37 – 11:01
**Jira Ref:** `New`
**Jira Status:** `Draft`

**As a** Site Superintendent
**I want to** have the parent Work Package pre-selected in the Create Assembly form whenever the loose parts I picked already belong to one
**So that** I can batch-create Assemblies inside a pre-scoped Work Package without manually picking the WP every time (and without accidentally losing the linkage)

**Functional Summary:**
When a Site Superintendent selects loose parts in the viewer that already belong to a Work Package (created via the loose-parts path in US-2), the Create Assembly form's Work Package dropdown opens already defaulted to that WP with an explicit "(auto-assigned)" suffix. Creating the Assembly inherits the WP; the loose parts promote out of the WP's loose-parts container and into the new Assembly under the WP. The form resets for "Create & Continue" with the dropdown still pointing at the inherited WP, supporting rapid batch creation.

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
- [ ] If the user overrides the dropdown to a _different_ WP, the new Assembly is assigned to that WP; the original WP's loose-parts count decrements and the destination WP's assembly count increments.
- [ ] The auto-inheritance logic must honour a `userSetWorkPackage` flag — once the user has manually set the dropdown, subsequent selection changes must not silently overwrite their choice.

**Constraints:**

- The `(auto-assigned)` suffix must be on the label only (not the value), so form persistence remains a plain WP id.
- Performance: the auto-detection effect runs on every selection change; must not trigger viewer-level recomputations more than once per selection event.

**Dependencies:**

- US-2 (loose-parts-only WP must exist to inherit from — created via the loose-parts path described in US-2).
- US-3 (WP dropdown component and filtering behaviour established in US-3).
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
>
> **⚠️ Pending decision (Christian sign-off required):** When the user overrides the auto-inherited WP to **None**, the current behaviour is to create the Assembly with no `workPackageId` while still removing the elements from the original WP's loose-parts container (because they became Assembly members). Confirm with Christian whether this is the intended outcome, or whether decoupling from the WP should also be explicitly confirmed by the user before proceeding. Document the decision here before closing this story.
>
> **2026-04-24 update:** The Work Package autocomplete field now shows existing WP suggestions on focus (`[showMenuOnFocus]="true"`) and includes a clear button (`[includeClear]="true"`), making it easier to discover available WPs and to remove a previously set WP without retyping.

---

## Summary

| #         | User Story                                                                          | Epic                                  | Persona             | Priority | Scenarios | Jira Ref | Jira Status |
| --------- | ----------------------------------------------------------------------------------- | ------------------------------------- | ------------------- | -------- | --------- | -------- | ----------- |
| US-1      | Add Assemblies & Loose Parts to an Existing WP (Edit mode)                          | WP ↔ Assembly assignment _(Proposed)_ | Site Superintendent | High     | 6         | New      | Draft       |
| US-2      | Create WP with Concurrent Assembly & Loose-Part Selection _(incl. loose-only path)_ | WP ↔ Assembly assignment _(Proposed)_ | Site Superintendent | High     | 9         | New      | Draft       |
| US-3      | Manually Assign WP during Assembly Creation                                         | WP ↔ Assembly assignment _(Proposed)_ | Site Superintendent | High     | 4         | New      | Draft       |
| US-4      | Auto-Inherit Parent WP when Creating Assemblies from Pre-Assigned Loose Parts       | WP ↔ Assembly assignment _(Proposed)_ | Site Superintendent | High     | 5         | New      | Draft       |
| **Total** |                                                                                     |                                       |                     |          | **24**    |          |             |

### Epic Coverage

| Epic                               | Layer      | Source                      | Jira Epic | Stories                                     | Total Scenarios | Priority Breakdown |
| ---------------------------------- | ---------- | --------------------------- | --------- | ------------------------------------------- | --------------- | ------------------ |
| Work Package ↔ Assembly assignment | Foundation | Proposed (child of FAB-114) | New       | US-1, US-2 _(incl. loose-only)_, US-3, US-4 | 24              | 4 High             |

> **Proposed epic rationale:** The demo explicitly focuses on the content-level linkage between Work Packages and the Assemblies / loose parts they own. [FAB-116](https://jira.trimble.tools/browse/FAB-116) (Defining WPs) covers WP metadata. [FAB-112](https://jira.trimble.tools/browse/FAB-112) / [FAB-314](https://jira.trimble.tools/browse/FAB-314) / [FAB-315](https://jira.trimble.tools/browse/FAB-315) cover Assembly creation. [FAB-121](https://jira.trimble.tools/browse/FAB-121) ("Work package content") is a candidate parent for some of these stories — review with the product owner whether this proposed epic should sit as a child of FAB-114, FAB-121, or merge with one of them. Recommended for review.

### Requirements Traceability

_(Traceability deferred — no FRD with REQ-XX references exists for this feature yet. A future FRD for "Work Package ↔ Assembly assignment" should be authored and this table back-filled.)_

---

## Personas

### Site Superintendent (SS)

- **Role:** Determines how assemblies are grouped and Work Packages are structured; plans fabrication delivery for optimal field installation. May also perform 3D model spooling directly.
- **Primary Goals in this epic:** Scope Work Packages by area; validate that every element is in the right WP before release to shop.
- **Key Features (this epic):** US-1 (edit-mode assignment), US-2 (create with concurrent assignment, including loose-parts-only area-selection path).

### VDC Coordinator (VDC)

- **Role:** Translates 2D designs into 3D models, manages design changes. Executes assembly definition and spooling in the 3D viewer, often under Site Superintendent direction.
- **Primary Goals in this epic:** Turn a pre-scoped Work Package (lots of loose parts) into clean Assemblies efficiently, without re-picking the WP each time.
- **Key Features (this epic):** US-3 (manual pick when no pre-assignment), US-4 (auto-inherit).

---

## Priority Guidelines

| Priority | Meaning in this epic                                                                                   |
| -------- | ------------------------------------------------------------------------------------------------------ |
| High     | Blocks the primary demo workflow — a user cannot go from "name-only WP" to "shop-ready WP" without it. |
| Medium   | Visualisation / validation sugar. Not blocking, but strongly requested to avoid silent mis-assignment. |
| Low      | Deferred — handled by a different epic family.                                                         |

---

**Template Version:** 3.1
**Last Updated:** 2026-04-24 — Updated US-1, US-2 for read-only WP colour; updated US-4, US-5 for autocomplete improvements; removed US-6 (viewer visualisation), US-7 (model ingestion), and US-8 (inline WP assembly form) — all deferred to future iterations. US-1: added all-selection-modes AC (FAB-328/329) and API-contract constraint. US-2: merged original US-3 (loose-parts-only create path) into US-2 functional summary and DoD; deleted standalone section; added colour-swatch-visibility constraint; simplified toast AC; added selection-mode AC (FAB-328/329). US-4: updated dependency reference to US-2; added pending Christian sign-off note on auto-None behaviour. Former US-5 (manually assign WP) renumbered to US-3 and repositioned before US-4 — US-3 establishes the WP dropdown and filter behaviour that US-4 builds on; added editable-state-only dropdown AC, type-ahead filter AC with partial-match sub-bullet; removed search-out-of-scope bullet. US-4 gains US-3 as a dependency.
**Reference:** `docs/guides/WORKFLOW_EXTRACTION_PROCESS.md`
**Jira Integration:** `docs/reference/JIRA_EPIC_MAP.md` — update with the new epic once approved. Use `/publish` to push accepted stories to Jira.
