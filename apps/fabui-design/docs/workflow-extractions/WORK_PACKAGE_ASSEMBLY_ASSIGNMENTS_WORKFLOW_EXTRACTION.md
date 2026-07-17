# Work Package ↔ Assembly Assignments Feature Workflow Extraction

**Purpose:** Source document for user story generation (Gemini `/story` gem)
**Detail Level:** Granular (step-by-step UI interactions)
**Format:** Gherkin-style scenarios
**Source:** Requirements recording by Ian Struthers, 2026-04-16 11:27 BST
**Recording:** `Work Package Assembly Assignments demo.mp4` (~15 min)
**Supporting notes:** `Work Package Assembly Assignments demo.docx` (Gemini meeting summary + transcript)
**Proposed Jira Epic:** Work Package ↔ Assembly assignment _(child of [FAB-114](https://jira.trimble.tools/browse/FAB-114) "Work package creation in isolation")_

> **Scope note:** Work Package _creation_ (name, dates, tags, status, workshop) is already covered by [`WORK_PACKAGE_CREATION_WORKFLOW_EXTRACTION.md`](WORK_PACKAGE_CREATION_WORKFLOW_EXTRACTION.md) / FAB-116. Assembly _creation_ (prefix + number, selection mechanics, batch mode, Revit sync) is covered by [`ASSEMBLY_CREATION_AND_MANAGEMENT_WORKFLOW_EXTRACTION.md`](ASSEMBLY_CREATION_AND_MANAGEMENT_WORKFLOW_EXTRACTION.md) / FAB-112. **This extraction focuses only on the linkage between Work Packages and the Assemblies / loose parts that make up their fabrication scope.**

---

## Table of Contents

1. [Add Assemblies & Loose Parts to an Existing Work Package (Edit mode)](#1-add-assemblies--loose-parts-to-an-existing-work-package-edit-mode)
2. [Create a Work Package with Concurrent Assembly / Loose-Part Selection](#2-create-a-work-package-with-concurrent-assembly--loose-part-selection)
3. [Pre-assign Loose Parts to a New Work Package by Area](#3-pre-assign-loose-parts-to-a-new-work-package-by-area)
4. [Auto-Inherit Parent Work Package when Creating Assemblies from Pre-Assigned Loose Parts](#4-auto-inherit-parent-work-package-when-creating-assemblies-from-pre-assigned-loose-parts)
5. [Manually Assign Work Package during Assembly Creation (no pre-assignment)](#5-manually-assign-work-package-during-assembly-creation-no-pre-assignment)
6. [Visualize Work Package Membership in the 3D Viewer](#6-visualize-work-package-membership-in-the-3d-viewer)
7. [Out of Scope — BOM-Ingestion Auto-Assign (future work)](#7-out-of-scope--bom-ingestion-auto-assign-future-work)

---

## Source Reference Mapping

Timestamps (approximate) from `Work Package Assembly Assignments demo.mp4`. Each range maps to the workflow categories it informs.

| Timestamp range | Speaker moment                                                                                                                                                             | Categories informed |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| 00:00 – 01:50   | Intro: goal is "how do we associate items to an existing Work Package, or concurrently create both".                                                                       | Overview            |
| 01:50 – 04:31   | Edits empty placeholder WP "Storm L4001", enters Edit mode, uses selection-mode toggles (area + individual), saves ⇒ 8 assemblies + 35 loose parts become blue.            | 1                   |
| 04:31 – 07:11   | Creates brand-new WP "Storm L4002", selects 9 assemblies + loose parts while the create form is open, clicks "Create" — viewer shows both the WP and its members coloured. | 2                   |
| 07:11 – 09:37   | Before assemblies are defined, pre-assigns 136 loose parts of an area to a brand-new WP "Storm L4003".                                                                     | 3                   |
| 09:37 – 11:01   | Opens Assemblies tab with L4003 pool of loose parts: WP dropdown is pre-populated with Storm L4003, creates assembly, rinse and repeat (auto-inherit + Create & Continue). | 4                   |
| 11:01 – 12:13   | In an area with no pre-assigned WP, user creates an assembly and manually picks a WP from the WP dropdown.                                                                 | 5                   |
| 12:13 – 13:40   | Review of visualization modes (colorize by Work Package); blue vs coloured loose parts; WP panel counts.                                                                   | 6                   |
| 13:40 – end     | "Future piece of work": during BOM/model ingestion, auto-assign all elements of a model to a placeholder WP so nothing is missed.                                          | 7 (out of scope)    |

---

## 1. Add Assemblies & Loose Parts to an Existing Work Package (Edit mode)

> **Persona:** Site Superintendent (primary), VDC Coordinator (secondary)
> **Entry point:** Project → 3D Viewer → Work Packages tab → pencil ("Edit") on an existing WP card

### Flow Diagram

```mermaid
flowchart LR
    WPList["Work Packages list<br/>(placeholder WP, 0 assemblies)"] -->|"Click Edit pencil"| EditForm["Edit Work Package form<br/>+ viewer enters selection mode"]
    EditForm -->|"Toggle selection mode<br/>(Individual / Area)"| Selecting["User selects elements<br/>in 3D viewer"]
    Selecting -->|"Selection overlaps existing assembly"| AutoCheck["Assembly auto-checked<br/>in form checklist"]
    Selecting -->|"Selection is loose"| LooseAdded["Loose element count<br/>increases in form"]
    EditForm -->|"Click Save / header ✔"| Persisted["WP now owns<br/>N assemblies + M loose parts"]
    Persisted -->|"Viewer re-renders"| Colorized["Members colorized with<br/>WP colour in viewer"]
    EditForm -->|"Click Cancel"| Discarded["Selection discarded<br/>viewer restored"]
```

### 1.1 Enter Edit Mode on a Placeholder Work Package

```gherkin
GIVEN I am on the Work Packages tab of the 3D Viewer page
AND a Work Package named "Storm L4001" exists with 0 assemblies and 0 loose parts
WHEN I click the Edit (pencil) icon on the Storm L4001 card
THEN the Edit Work Package form appears above the Work Packages list
AND the form is pre-populated with the Work Package's name, due date, status, description, colour and tags
AND the 3D viewer enters Work Package selection mode
AND elements that already belong to other Work Packages are rendered as ghosted / non-selectable
AND elements that are currently unassigned remain fully selectable
```

### 1.2 Switch Selection Mode while Editing

```gherkin
GIVEN the Edit Work Package form is open and the viewer is in Work Package selection mode
WHEN I toggle the selection mode between "Individual" and "Area"
THEN subsequent viewer clicks / drags use the newly selected mode
AND previously selected elements remain selected across the mode toggle
```

### 1.3 Select an Assembly via the 3D Viewer

```gherkin
GIVEN the Edit Work Package form is open
AND at least one existing Assembly in the model is currently unassigned to any Work Package
WHEN I click an element in the 3D viewer that belongs to that Assembly
THEN every element of that Assembly becomes visually selected in the viewer
AND the Assembly's row in the form's "Assemblies" checklist becomes checked
AND the "Selected assemblies" counter in the form increases by 1
```

### 1.4 Select Loose Elements via Area Selection

```gherkin
GIVEN the Edit Work Package form is open and selection mode is set to "Area"
WHEN I drag a rectangle over a region of the 3D viewer that contains parts not yet in any Assembly or Work Package
THEN each captured element is added to the form's "Loose elements" list
AND the "Loose element count" displayed in the form increases by the number captured
AND the viewer highlights those elements with the current selection colour
```

### 1.5 Save the Edited Work Package

```gherkin
GIVEN the Edit Work Package form shows at least one selected Assembly or loose element
WHEN I click "Save" in the form (or the ✔ in the form header)
THEN every checked Assembly is assigned to this Work Package
AND every listed loose element is added to the Work Package's loose-parts container
AND the Work Package card shows the updated assembly count and loose-part count
AND the viewer colourizes the new members with the Work Package colour
AND the form closes and the Work Packages list is returned to the default state
```

### 1.6 Cancel without Saving

```gherkin
GIVEN the Edit Work Package form is open with unsaved selections
WHEN I click "Cancel"
THEN no changes are persisted to the Work Package
AND the form closes
AND the viewer returns to its previous visual state (no new members highlighted)
```

> **Implementation note (WF1):** The current fabui-design edit flow (`libs/fabui-design/viewer-3d/feature/src/lib/components/model-panel/work-packages-tab`) implements this via `onEditWorkPackage` → `enterWpFormMode()`. It supports **per-section saves** (Details / Assemblies / Loose) and a header "save all" checkmark that triggers `onSaveAll()`. Acceptance criteria should reflect the "single save" user intent shown in the demo while allowing the per-section save capability as a refinement.

---

## 2. Create a Work Package with Concurrent Assembly / Loose-Part Selection

> **Persona:** Site Superintendent (primary), VDC Coordinator (secondary)
> **Entry point:** Project → 3D Viewer → Work Packages tab → "Create New Work Package" button, starting with nothing selected

### Flow Diagram

```mermaid
flowchart LR
    WPList["Work Packages list"] -->|"Click 'Create New Work Package'"| CreateForm["Create WP form<br/>+ viewer enters creation mode"]
    CreateForm -->|"Enter prefix + number"| Named["WP named (e.g. Storm L4002)"]
    Named -->|"Select assemblies<br/>/ loose parts in 3D"| Populated["Form shows N assemblies<br/>+ M loose elements"]
    Populated -->|"Click 'Create'"| OneShot["WP created AND<br/>assignments applied"]
    OneShot -->|"Viewer re-renders"| Colorized["New members colorized<br/>with WP colour"]
    OneShot -->|"Number auto-bumps"| ReadyNext["Form ready for next WP<br/>(Create & Continue)"]
```

### 2.1 Open Create Work Package Form

```gherkin
GIVEN I am on the Work Packages tab of the 3D Viewer page
WHEN I click "Create New Work Package"
THEN the Create Work Package form appears above the Work Packages list
AND the form's name prefix defaults to the most recently used prefix (if any)
AND the name suffix is auto-populated with the next sequential number for that prefix
AND the colour swatch defaults to the next unused Work Package colour
AND the 3D viewer enters Work Package creation mode
AND elements already assigned to other Work Packages are ghosted in the viewer
```

### 2.2 Select Assemblies and Loose Parts while the Form is Open

```gherkin
GIVEN the Create Work Package form is open
WHEN I click and drag (Area mode) or click elements (Individual mode) in the 3D viewer
THEN the form's "Assemblies" checklist auto-checks any Assembly whose elements are in the selection
AND the form's "Loose elements" count reflects any selected elements that do not belong to an Assembly
AND the viewer keeps those elements highlighted in the active selection colour
```

### 2.3 Create the Work Package with Concurrent Assignments

```gherkin
GIVEN the Create Work Package form shows a prefix + number (e.g. "Storm L4002")
AND the form shows at least one selected Assembly or loose element
WHEN I click "Create"
THEN a new Work Package is persisted with the entered name, colour, dates, status and tags
AND every selected Assembly is assigned to the new Work Package
AND every selected loose element is added to the new Work Package's loose-parts container
AND the new Work Package card appears at the top of the Work Packages list with the correct assembly and loose-part counts
AND the viewer colourizes those members with the Work Package colour
```

### 2.4 Continue Creating with Auto-Bumped Number

```gherkin
GIVEN I have just created a Work Package using "Create" in the form
WHEN the create-success toast appears
THEN the number suffix in the form auto-increments by 1 (preserving leading-zero padding)
AND other fields (assemblies, loose parts, description, tags, dates) reset so I can create another Work Package without retyping the prefix
```

### 2.5 Cancel Create with Unsaved Selections

```gherkin
GIVEN the Create Work Package form is open with unsaved selections
WHEN I click "Cancel"
THEN no Work Package is persisted
AND no Assembly or loose-part assignments are made
AND the viewer exits creation mode and returns to its previous state
```

> **Implementation note (WF2):** Current code (`work-packages-tab.component.ts` → `onFormCreated` → `applyAssignments`) already captures `formData.assemblyIds` and `formData.looseElementIds` and applies them after `createWorkPackageSuccess$`. The WorkPackageCreateRequest model does not yet declare `assemblyIds` / `looseElementIds` as first-class fields; the assignments run as follow-up actions. Acceptance criteria can stay at the user-visible level (one click to "create and link").

---

## 3. Pre-assign Loose Parts to a New Work Package by Area

> **Persona:** Site Superintendent (primary), VDC Coordinator (secondary)
> **Entry point:** Project → 3D Viewer → Work Packages tab → "Create New Work Package" with an **area selection** containing parts that are NOT yet grouped into Assemblies.

### Flow Diagram

```mermaid
flowchart LR
    EmptyArea["Area of model<br/>with only loose parts<br/>(no assemblies)"] -->|"Area-select region"| Selected["Area selection:<br/>N loose elements"]
    Selected -->|"Click 'Create New Work Package'"| CreateForm["Create WP form<br/>pre-populated with loose parts"]
    CreateForm -->|"Name and Create"| PreAssigned["WP created with<br/>N loose parts, 0 assemblies"]
    PreAssigned -->|"Viewer re-renders"| Blue["136 elements coloured<br/>with WP colour"]
```

### 3.1 Area-Select a Region Containing Only Loose Parts

```gherkin
GIVEN the 3D viewer is on the Work Packages tab and no form is open
AND the selection mode is "Area"
WHEN I drag a rectangle over an area of the model whose elements are not in any Assembly and not in any Work Package
THEN all captured elements are added to the active viewer selection
AND the selection count displays the total number of elements (e.g. 136)
AND the selection contains 0 Assemblies and N loose elements
```

### 3.2 Open Create Form Carrying the Area Selection Forward

```gherkin
GIVEN an area selection of loose elements exists in the viewer
WHEN I click "Create New Work Package"
THEN the Create Work Package form opens
AND the "Assemblies" checklist is empty
AND the "Loose elements" count equals the number of selected elements (e.g. 136)
AND the selected elements remain visually selected in the viewer
```

### 3.3 Create Work Package with Only Loose Parts

```gherkin
GIVEN the Create Work Package form shows 0 Assemblies and N loose elements
AND I have entered a valid prefix + number (e.g. "Storm L4003")
WHEN I click "Create"
THEN a new Work Package is persisted
AND the N loose elements are added to that Work Package's loose-parts container
AND the Work Package card shows "0 assemblies · N loose parts"
AND the viewer colourizes those N elements with the Work Package colour
```

### 3.4 Adjust Area Selection Before Creating

```gherkin
GIVEN an area selection is active with 136 loose elements
WHEN I add another area to the selection, or remove elements individually
THEN the "Loose elements" count in the Create form updates in real time
AND the "Create" button remains enabled as long as the name fields are valid
```

> **Implementation note (WF3):** This is supported by the existing code path — when no assemblies overlap the selection, `formData.assemblyIds` is empty and all elements flow through `formData.looseElementIds` to `addLoosePartsToWorkPackage(wpId, ids)`. Ian's "136 loose parts turned the WP colour" is directly achievable today via this flow.

---

## 4. Auto-Inherit Parent Work Package when Creating Assemblies from Pre-Assigned Loose Parts

> **Persona:** VDC Coordinator (primary), Site Superintendent (secondary)
> **Entry point:** Project → 3D Viewer → Assemblies tab → "Create Assembly" while the selection consists of loose parts that already belong to a Work Package.

### Flow Diagram

```mermaid
flowchart LR
    WPExists["Storm L4003 exists<br/>with N loose parts"] -->|"Select some of those loose parts"| Selected["Viewer selection<br/>(loose parts in 1 WP)"]
    Selected -->|"Open Assembly form"| AsmForm["Assembly form opens<br/>WP dropdown shown"]
    AsmForm -->|"WP dropdown defaults to<br/>'Storm L4003 (auto-assigned)'"| Default["Pre-populated WP choice"]
    Default -->|"Create (keep default)"| Inherited["New Assembly assigned to L4003<br/>loose parts removed from loose pool"]
    Default -->|"User changes dropdown"| Overridden["New Assembly assigned to different WP"]
```

### 4.1 Open Assembly Form from a Selection of Pre-Assigned Loose Parts

```gherkin
GIVEN a Work Package "Storm L4003" exists and owns N loose parts (no assemblies yet)
AND I have selected some of those loose parts in the 3D viewer
WHEN I open the Create Assembly form
THEN the form's Work Package dropdown is visible
AND the dropdown's selected value is "Storm L4003" with the suffix "(auto-assigned)"
AND the dropdown options list all existing Work Packages plus a "None" option
```

### 4.2 Accept the Auto-Inherited Work Package

```gherkin
GIVEN the Assembly form shows the Work Package dropdown auto-selected to "Storm L4003"
AND I have entered a valid Assembly prefix + number
WHEN I click "Create & Continue"
THEN a new Assembly is persisted with `workPackageId` = Storm L4003
AND the Assembly appears under Storm L4003 in the Work Packages tab
AND the parts that became the Assembly are removed from Storm L4003's loose-parts container
AND the Work Package's "loose parts" count decreases and its "assemblies" count increases
```

### 4.3 Override the Auto-Inherited Work Package

```gherkin
GIVEN the Assembly form shows the Work Package dropdown auto-selected to "Storm L4003"
WHEN I change the dropdown to "None" or to a different Work Package (e.g. "Storm L4001")
THEN the "(auto-assigned)" suffix is removed from the label
AND the next Create action assigns the Assembly to the manually selected Work Package
AND Storm L4003's loose parts that were just promoted to an Assembly are still removed from its loose pool (if "None" was picked, they become Assembly members with no WP)
```

### 4.4 Selection Spans Multiple Work Packages

```gherkin
GIVEN my viewer selection contains loose parts that belong to more than one Work Package
WHEN the Create Assembly form opens
THEN the Work Package dropdown does NOT auto-select any value
AND a warning is shown informing the user that the selection spans multiple Work Packages
AND I must manually pick a Work Package (or "None") before I can Create
```

### 4.5 Batch Create Multiple Assemblies under the Same WP

```gherkin
GIVEN the Assembly form has auto-inherited Storm L4003
WHEN I click "Create & Continue"
THEN the form resets for the next Assembly
AND the Assembly name prefix is preserved and the number is bumped by 1
AND the Work Package dropdown remains on "Storm L4003 (auto-assigned)" for the next selection that still falls within L4003
```

> **Implementation note (WF4):** The assembly form (`assembly-form.component.ts`) already implements the `loosePartToWpMap` input, the auto-selection effect (guarded by `userSetWorkPackage`), the `(auto-assigned)` label suffix, and propagation of `workPackageId` through `AssemblyCreateRequest`. Acceptance criteria should preserve the "(auto-assigned)" label because it exceeds what Ian described in the demo and is user-visible in the current build.

---

## 5. Manually Assign Work Package during Assembly Creation (no pre-assignment)

> **Persona:** VDC Coordinator (primary), Site Superintendent (secondary)
> **Entry point:** Project → 3D Viewer → Assemblies tab → "Create Assembly" while the selection is elements that are NOT in any Work Package yet.

### Flow Diagram

```mermaid
flowchart LR
    UnassignedArea["Area of model with<br/>no WP assignment"] -->|"Select elements"| AsmSelection["Viewer selection<br/>(no WP context)"]
    AsmSelection -->|"Open Assembly form"| AsmForm["Assembly form<br/>WP dropdown = 'None'"]
    AsmForm -->|"User opens WP dropdown"| Choosing["List of existing WPs"]
    Choosing -->|"Pick Storm L4003"| Picked["WP manually set"]
    Picked -->|"Create & Continue"| Linked["New Assembly assigned to L4003"]
```

### 5.1 Open Assembly Form with No Pre-Assigned WP

```gherkin
GIVEN my viewer selection contains elements that are not in any Work Package
AND at least one Work Package exists in the project
WHEN I open the Create Assembly form
THEN the Work Package dropdown is visible
AND the dropdown's selected value is "None"
AND no "(auto-assigned)" suffix appears on any option
```

### 5.2 Pick a Work Package Manually

```gherkin
GIVEN the Create Assembly form is open with the Work Package dropdown set to "None"
WHEN I open the Work Package dropdown
THEN I see every existing Work Package in the project (e.g. "Storm L4001", "Storm L4002", "Storm L4003")
AND I can select one of them
AND the dropdown's selected value updates to the chosen Work Package
AND the Assembly form marks the WP as user-picked (the auto-detection effect will not override it)
```

### 5.3 Create Assembly with Manually Chosen WP

```gherkin
GIVEN the Create Assembly form has a valid name and a manually chosen Work Package "Storm L4003"
WHEN I click "Create & Continue"
THEN the new Assembly is persisted with `workPackageId` = Storm L4003
AND the Assembly appears under Storm L4003 in the Work Packages tab
AND the elements that formed the Assembly are added to Storm L4003's assembly scope
AND the WP dropdown persists on "Storm L4003" for the next Create & Continue, so I can batch multiple assemblies into the same Work Package
```

### 5.4 Keep "None" to Create an Unassigned Assembly

```gherkin
GIVEN the Create Assembly form has the Work Package dropdown set to "None"
WHEN I click "Create & Continue"
THEN the new Assembly is persisted with no `workPackageId`
AND the Assembly appears only in the Assemblies tab (not under any Work Package card)
```

> **Implementation note (WF5):** The dropdown is rendered unconditionally when at least one Work Package exists in the project (`@if (workPackages().length > 0)` in `assembly-form.component.html`). The `selectedWorkPackageId` signal defaults to `''` (= None) in the absence of a `loosePartToWpMap` match, then flows through `AssemblyCreateRequest.workPackageId`.

---

## 6. Visualize Work Package Membership in the 3D Viewer

> **Persona:** Site Superintendent, VDC Coordinator, Workshop Superintendent
> **Entry point:** Project → 3D Viewer → colorize-by toolbar → "Work Package"

### Flow Diagram

```mermaid
flowchart LR
    Default["Viewer default colours"] -->|"Toggle 'Colorize by Work Package'"| Colorized["Every assigned element<br/>coloured by its WP colour"]
    Colorized -->|"Click a WP card"| Focused["WP Focus mode:<br/>only that WP's elements<br/>coloured, others ghosted"]
    Focused -->|"Toggle off"| Default
```

### 6.1 Toggle Colorize by Work Package

```gherkin
GIVEN the 3D viewer is open with at least one Work Package that owns assemblies or loose parts
WHEN I select "Work Package" in the viewer's Colorize toolbar
THEN every element that belongs to any Work Package is rendered in that Work Package's colour
AND elements that belong to no Work Package are rendered in the default / neutral colour
AND a legend (or the Work Packages list) shows which colour maps to which Work Package
```

### 6.2 WP Panel Reflects Membership Counts

```gherkin
GIVEN colorize-by-Work Package is active
WHEN I look at a Work Package card in the Work Packages list
THEN the card displays the number of Assemblies it owns
AND the card displays the number of loose parts it owns
AND those counts update live when I save an edit or create a Work Package
```

### 6.3 Focus a Single Work Package

```gherkin
GIVEN multiple Work Packages are visualised in the viewer
WHEN I click a specific Work Package card
THEN the viewer enters Work Package Focus mode for that WP
AND only the assemblies and loose parts of that Work Package are fully coloured
AND all other elements are ghosted / decolorized
AND clicking again (or Close in the breadcrumb) exits Focus mode and restores the full colorization
```

> **Implementation note (WF6):** `ViewerStateMachineService.applyVisualRules()` already routes `colorByMode === 'workPackage'` to the WP colourizer, and `focusWorkPackage()` handles the ghost-others-on-focus visualization (see `work-packages-tab.component.ts`, `onWorkPackageClick`). Acceptance criteria can take this as steady-state behaviour.

---

## 7. Out of Scope — BOM-Ingestion Auto-Assign (future work)

> **Not included in the proposed epic.** Ian flagged this at 13:40+ as a "follow-on piece of work to think about". Captured here so the scope is explicit and so a future epic under BOM ingestion / model ingestion ([FAB-195](https://jira.trimble.tools/browse/FAB-195)) can pick it up.

### 7.1 Placeholder Scenario — Ingest Model Creates a Default Work Package

```gherkin
GIVEN I am ingesting a Revit / Corsa model for a project that has no Work Packages yet
WHEN the ingestion completes
THEN a placeholder Work Package is proposed (or auto-created, pending UX decision)
AND every ingested element is tentatively assigned to that placeholder Work Package as loose parts
AND the Site Superintendent / VDC Coordinator can later split the placeholder into real Work Packages via the flows in categories 1–5

# Out of scope for this epic — do not implement as part of FAB-114 children.
# Capture here so future BOM / model-ingestion work (FAB-195 family) picks it up.
```

---

## Summary

| #         | Workflow                                                                                | Scenarios                                     |
| --------- | --------------------------------------------------------------------------------------- | --------------------------------------------- |
| 1         | Add Assemblies & Loose Parts to an Existing Work Package (Edit mode)                    | 6                                             |
| 2         | Create a Work Package with Concurrent Assembly / Loose-Part Selection                   | 5                                             |
| 3         | Pre-assign Loose Parts to a New Work Package by Area                                    | 4                                             |
| 4         | Auto-Inherit Parent Work Package when Creating Assemblies from Pre-Assigned Loose Parts | 5                                             |
| 5         | Manually Assign Work Package during Assembly Creation                                   | 4                                             |
| 6         | Visualize Work Package Membership in the 3D Viewer                                      | 3                                             |
| 7         | BOM-Ingestion Auto-Assign _(out of scope, placeholder)_                                 | 1                                             |
| **Total** |                                                                                         | **28 scenarios** (27 active + 1 out of scope) |

---

## Workflow Overview

```mermaid
flowchart TD
    subgraph wp1 ["1. Edit existing WP"]
        E1["Placeholder WP<br/>(0 assemblies)"] -->|"Edit + 3D select + Save"| E2["WP owns assemblies<br/>+ loose parts"]
    end
    subgraph wp2 ["2. Create WP with concurrent selection"]
        C1["Nothing selected"] -->|"Create form + 3D select + Create"| C2["New WP owns<br/>assemblies + loose parts"]
    end
    subgraph wp3 ["3. Pre-assign loose parts by area"]
        A1["Area with only loose parts"] -->|"Area-select + Create"| A2["New WP owns<br/>loose parts (0 assemblies)"]
    end
    subgraph wp4 ["4. Auto-inherit on assembly creation"]
        I1["WP owns loose parts"] -->|"Select some + Create Assembly"| I2["Assembly inherits WP<br/>(auto-assigned dropdown)"]
    end
    subgraph wp5 ["5. Manual WP pick on assembly creation"]
        M1["No WP context"] -->|"Create Assembly + pick WP"| M2["Assembly linked<br/>to chosen WP"]
    end
    subgraph wp6 ["6. Visualization"]
        V1["Viewer colorize by WP"] -->|"Click WP card"| V2["WP Focus mode"]
    end

    wp1 --> wp6
    wp2 --> wp6
    wp3 --> wp4
    wp4 --> wp6
    wp5 --> wp6
```

---

## Scenario Coverage

| State Category   | Covered | Missing                                         | Notes                                                                                                                                          |
| ---------------- | ------- | ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Happy path       | Yes     | –                                               | All six active workflows cover their primary success path.                                                                                     |
| Loading states   | Partial | Creation spinner, dropdown hydration            | Inherited from existing WP / Assembly flows; worth referencing in AC but not re-specified here.                                                |
| Empty states     | Yes     | –                                               | WF1.1 covers the "placeholder WP with 0 assemblies" empty state; WF5 covers "project has no WPs yet" implicitly via the dropdown-hidden guard. |
| Error states     | Partial | Failure of assign action after WP create        | Recording does not show error flows; flagged for AC to require a failure toast and rollback.                                                   |
| Validation       | Yes     | –                                               | WF4.4 captures the multi-WP-selection ambiguity; WF2.3 relies on existing WP name validation.                                                  |
| Permissions/auth | N/A     | –                                               | Out of scope for this extraction (covered by project-level auth, not WP↔Assembly linkage).                                                     |
| Offline/degraded | N/A     | –                                               | Mock / local-state app; live offline behaviour belongs to ingestion/sync work (WF7).                                                           |
| Mobile behaviour | Partial | –                                               | 3D Viewer + panel layout is desktop-first; no mobile-specific scenario in recording.                                                           |
| Dark mode        | N/A     | –                                               | Handled by Modus design system.                                                                                                                |
| Accessibility    | Partial | Keyboard-only alternatives to area select       | Recording does not show keyboard flow; flagged as an AC gap.                                                                                   |
| Edge cases       | Partial | 0-selection create, huge selection (>10k parts) | Area-select of 136 parts covered; large-model stress testing not demoed.                                                                       |

**Coverage Score:** 6.5 / 11 categories substantively covered (remainder either N/A or flagged for AC refinement).

---

## Data Model Reference

This extraction introduces no new entities — it relies on linkage fields already present on existing models. Below lists the fields _touched_ by the workflows and any gaps.

### `WorkPackage` (see `libs/fabui-design/work-packages/data-access/src/lib/models/work-package.model.ts`)

| Field                           | Type                | Used in       | Description                                                                              |
| ------------------------------- | ------------------- | ------------- | ---------------------------------------------------------------------------------------- |
| `id`                            | string              | all           | Identifier referenced as `workPackageId` on assemblies and loose-part buckets.           |
| `name`                          | string              | all           | Display name in the WP dropdown on the Assembly form.                                    |
| `assemblyCount`                 | number              | WF1, WF2, WF6 | Count shown on WP card; increments when assemblies are assigned, decrements on removal.  |
| `totalItems` / `completedItems` | number              | WF3, WF6      | Roll-up counts that include loose parts; must update when loose parts are added/removed. |
| `status`                        | `WorkPackageStatus` | WF1, WF2      | Not mutated by these workflows but displayed in form.                                    |

**Gap flagged:** the `WorkPackage` model does not currently expose explicit `assemblyIds` / `looseElementIds` collections — they are resolved by querying `Assembly[]` and loose-part state. If a Work Package detail endpoint is defined later, these should be first-class ids.

### `IFabItem` / `AssemblyCreateRequest` (see `libs/fabui-design/shared/data-access/src/lib/models/assembly.model.ts`)

| Field                                 | Type              | Used in                                 | Description                                                                       |
| ------------------------------------- | ----------------- | --------------------------------------- | --------------------------------------------------------------------------------- |
| `IFabItem.workPackageId`              | string (optional) | WF1, WF2, WF4, WF5, WF6                 | Back-reference from an Assembly or loose-part bucket to its parent WP.            |
| `AssemblyCreateRequest.workPackageId` | string (optional) | WF4, WF5                                | Set by the Assembly form when the user (or the auto-inherit effect) selects a WP. |
| `AssemblyUpdateRequest.workPackageId` | string (optional) | WF1 (via `assignAssemblyToWorkPackage`) | Allows an Assembly to be moved between WPs.                                       |
| `IFabItem.itemIds`                    | string[]          | WF1.4, WF3                              | Element ids that compose an Assembly or loose-part bucket.                        |
| `IFabItem.fabItemType = 'loose'`      | literal           | WF1.4, WF3, WF4                         | Marks loose-part containers inside a WP.                                          |

### Auxiliary data surfaces

| Surface                                                | Type                               | Used in                                     |
| ------------------------------------------------------ | ---------------------------------- | ------------------------------------------- |
| `loosePartToWorkPackageMap$` (from `AssemblyFacade`)   | `Record<elementId, workPackageId>` | WF4.1–4.5 (auto-inherit logic)              |
| `AssemblyFacade.assignAssemblyToWorkPackage`           | action                             | WF1.5, WF4.2                                |
| `AssemblyFacade.addLoosePartsToWorkPackage`            | action                             | WF1.5, WF2.3, WF3.3                         |
| `AssemblyFacade.removeLoosePartsFromWorkPackage`       | action                             | WF4.2 (when loose parts become an assembly) |
| `ViewerStateMachineService.enterWorkPackageCreation()` | state transition                   | WF1.1, WF2.1, WF3.1                         |
| `ViewerStateMachineService.applyVisualRules()`         | visual driver                      | WF6                                         |

### `WorkPackageCreateRequest` enhancement (gap)

The existing request (see `assembly.model.ts`) does **not** include `assemblyIds` / `looseElementIds`. Today these are applied by the UI via follow-up actions after `createWorkPackageSuccess$`. Two options for the new stories:

1. **No change (UI-level wiring only)** — keep the post-create action chain, add AC that guarantees atomic user perception ("one click ⇒ WP + members linked").
2. **Extend the request** with `assemblyIds?: string[]` and `looseElementIds?: string[]` for true atomicity and parity with the demo's "one click".

Option (1) matches current code; option (2) is worth discussing with the backend team if true transactional behaviour is required. Stories should cite both options as a design choice.

---

## Notes

- The recording uses "association" and "assignment" interchangeably. **Canonical term: assignment** (matches domain glossary: "Work Package assignment").
- Ian consistently names WPs `Storm L4001`, `Storm L4002`, `Storm L4003`; these are just fixture names, not a special naming rule. Stories do not need to preserve them.
- "Area select" vs "Individual select" UI affordance already exists in `ViewerIntegrationService`; stories refer to it generically as "selection mode".
- The video never shows re-assigning an Assembly to a different WP while it is already owned. That flow is implied to be supported via the Edit mode (WF1) but is not explicitly demoed. Flagged as an AC clarification for US-1.
- `createAssemblySuccess$` in the current code auto-calls `assignAssemblyToWorkPackage` when the creation context has a WP — this is the mechanism powering WF4 and WF5.

---

## Next Step: Generate User Stories

See companion document [`WORK_PACKAGE_ASSEMBLY_ASSIGNMENTS_USER_STORIES.md`](WORK_PACKAGE_ASSEMBLY_ASSIGNMENTS_USER_STORIES.md).

**Template Version:** 1.0
**Last Updated:** April 2026
**Reference:** See `docs/guides/WORKFLOW_EXTRACTION_PROCESS.md` for detailed guidance
