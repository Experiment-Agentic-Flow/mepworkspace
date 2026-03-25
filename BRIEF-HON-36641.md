---
issueKey: HON-36641
issueType: Story
isEpic: false
isSpike: false
summary: "[Audit Trail/Summary/Measurement Summary/Designations/Assembly Library] Add best fit options to the columns headers"
---

# Requirement Brief: HON-36641

> **Project**: MEP - Estimation MEP & LiveCount (HON)  
> **Status**: To Do  
> **Priority**: Undecided  
> **Reporter**: Marlies Mooijekind  
> **Assignee**: Unassigned  
> **Story Points**: 5  
> **Sprint**: 26.Mar.2 Quantum  
> **Epic**: HON-3412 – Enhancements Backlog  
> **Platform**: Web  
> **Product**: MEP – Quantum  
> **Created**: 2026-02-24 | **Updated**: 2026-03-24

---

## Problem Statement

Estimators must manually resize grid columns across multiple views (Audit Trail, Summary, Measurement Summary, Designations, Assembly Library) to see content. This is time-consuming and repetitive. The feature requests automatic "best fit" column resizing via a column-header context menu and double-click—consistent with the pattern already delivered in HON-36507 for the Cost Allocation grid.

---

## Personas & Actors

| Actor | Role |
|-------|------|
| **Estimator** | Primary user who resizes columns to read content |
| **Developer** | Implements context menu and keyboard/mouse interactions |
| **QA / Tester** | Verifies functionality and translations |

---

## User Stories

1. **As an estimator**, I want a context menu on every column header in the Audit Trail grid so that I can quickly fit one or all column widths to the cell content without manually dragging.

2. **As an estimator**, I want context menu options (Fit Content / Fit Content All Columns) in the create/edit Assembly Library item table so that I can read long content without manual resizing.

3. **As an estimator**, I want context menu options (Fit Content / Fit Content All Columns) in the create/edit Designation item table so that columns are always perfectly sized for content.

4. **As an estimator**, I want a full column-header context menu in the LiveCount Summary and Measurement Summary grids (Sort Ascending, Sort Descending, Clear Sorting, Fit Content, Fit Content All Columns) so that I can both sort and resize columns in one place.

5. **As an estimator**, I want to double-click the column resize handle to auto-fit a single column so that I can quickly adjust one column with a familiar gesture.

6. **As a Dutch-speaking estimator using LiveCount**, I want all context menu options translated to Dutch so that the UI is consistent with the rest of the application.

---

## Functional Requirements

1. **Audit Trail grid** – A context menu MUST appear when right-clicking (or via the header arrow) on any column header, containing:
   - *Fit Content* – resizes the targeted column to fit its content.
   - *Fit Content (all columns)* – resizes all visible columns simultaneously.

2. **Assembly Library – items table (create/edit assembly)** – Same context menu as requirement 1 (Fit Content, Fit Content all columns).

3. **Designations – items table (create/edit designation)** – Same context menu as requirement 1.

4. **LiveCount – Summary grid** – The column-header context menu MUST contain:
   - Sort Ascending
   - Sort Descending
   - Clear Sorting
   - Fit Content
   - Fit Content (all columns)

5. **LiveCount – Measurement Summary grid** – Same context menu as requirement 4.

6. **Double-click behaviour** – Double-clicking the column resize arrow/handle MUST trigger *Fit Content* for that specific column in all affected grids.

7. **Column width persistence** – After applying *Fit Content* or *Fit Content (all columns)*, the resulting column widths MUST be remembered (persisted across sessions or navigation, consistent with existing column width persistence behaviour).

8. **Icon suppression** – The *Fit Content* menu item MUST NOT display a special icon (as noted in the design: "Ignore the icon for Fit Content").

9. **Translations (Localisation)** – The following string keys MUST be translated in all three languages for LiveCount:

   | EN | FR | NL |
   |----|----|----|
   | Sort Ascending | Trier par ordre croissant | Sorteren oplopend |
   | Sort Descending | Trier par ordre décroissant | Sorteren aflopend |
   | Clear Sorting | Effacer le tri | Sortering wissen |
   | Fit Content | Ajuster le contenu | Auto aanpassen |
   | Fit Content (all columns) | Ajuster le contenu (toutes les colonnes) | Auto aanpassen (alle kolommen) |

10. **Scope exclusion** – The *Sort Ascending / Sort Descending / Clear Sorting* options MUST NOT appear in the Audit Trail, Assembly Library, or Designations context menus (only Fit Content options apply there).

---

## Non-Functional Requirements

### Performance
- Column auto-resize MUST complete within a perceptible time (< 500 ms) for grids with typical data volumes.

### Accessibility
- Context menu items MUST be keyboard-navigable (Tab / Enter / Escape).
- Menu items MUST have appropriate ARIA roles.

### Security
- No server-side data is transmitted as part of this feature; the resize operation is purely client-side.

### Browser Compatibility
- Feature MUST function in all browsers supported by the MEP Quantum web app.

### Internationalisation
- Dutch translations (NL) are required for LiveCount; French (FR) translations are required for both Estimation MEP and LiveCount.

---

## Acceptance Criteria

- [ ] **AC-1**: Right-clicking a column header in the Audit Trail displays a context menu with exactly: *Fit Content*, *Fit Content (all columns)* — no more, no fewer.
- [ ] **AC-2**: Right-clicking a column header in the Assembly Library items table (create/edit assembly) displays: *Fit Content*, *Fit Content (all columns)*.
- [ ] **AC-3**: Right-clicking a column header in the Designations items table (create/edit designation) displays: *Fit Content*, *Fit Content (all columns)*.
- [ ] **AC-4**: Right-clicking a column header in LiveCount Summary displays: *Sort Ascending*, *Sort Descending*, *Clear Sorting*, *Fit Content*, *Fit Content (all columns)*.
- [ ] **AC-5**: Right-clicking a column header in LiveCount Measurement Summary displays the same five options as AC-4.
- [ ] **AC-6**: Clicking *Fit Content* resizes only the targeted column to fit its content.
- [ ] **AC-7**: Clicking *Fit Content (all columns)* resizes all visible columns to fit their content.
- [ ] **AC-8**: Selecting a sort option in LiveCount sorts the grid accordingly; *Clear Sorting* removes any active sort.
- [ ] **AC-9**: Double-clicking the column resize arrow/handle triggers *Fit Content* for that column in all affected grids.
- [ ] **AC-10**: After applying fit content, the column widths are retained when navigating away and returning (persistence).
- [ ] **AC-11**: The *Fit Content* menu item has no icon.
- [ ] **AC-12**: All context menu labels in LiveCount are displayed in Dutch when the app language is set to NL.
- [ ] **AC-13**: All context menu labels in both apps are displayed in French when the app language is set to FR.
- [ ] **AC-14**: Sort Ascending / Sort Descending / Clear Sorting do NOT appear in the Audit Trail, Assembly Library, or Designations context menus.

---

## In Scope

- Audit Trail grid column-header context menu
- LiveCount Summary grid column-header context menu (with sort options + fit content)
- LiveCount Measurement Summary grid column-header context menu (with sort options + fit content)
- Designations items table column-header context menu
- Assembly Library items table column-header context menu
- Double-click auto-fit gesture for all above grids
- Column width persistence after fit content
- FR and NL translations for all new menu strings

---

## Out of Scope

- Other grids not explicitly named (e.g., the Cost Allocation grid — already completed in HON-36507)
- Adding Sort options to Audit Trail / Assembly Library / Designations (only Fit Content applies)
- Backend or server-side changes
- Mobile / tablet UI (Web platform only)
- New icon assets for the Fit Content menu item

---

## Reference & Related Issues

| Key | Summary | Status | Relationship |
|-----|---------|--------|--------------|
| [HON-36507](https://jira.trimble.tools/browse/HON-36507) | [Cost Allocation] Best fit column options for the cost grid | Shipped | Prior implementation reference — best fit was added to MEPGrid; this story extends to the remaining grids |
| [HON-3412](https://jira.trimble.tools/browse/HON-3412) | Enhancements Backlog | In Progress | Parent Epic |

---

## Attached Design Assets

| File | Description |
|------|-------------|
| `image-2026-02-24-12-09-03-909.png` | Initial design mockup showing context menu layout |
| `image-2026-02-25-10-45-57-046.png` | Updated design screenshot (attached 2026-02-25) |

> **Design note**: Ignore any *Fit Content* icon shown in the mockup — menu items should render without an icon.

---

## Implementation Impact

> Derived from labels, components, and notes. No assumptions beyond provided data.

- **Library affected**: `MEPGrid` shared grid component (already extended for Cost Allocation in HON-36507 — the same `MEPGrid` pattern must be replicated or re-used for Audit Trail, Assembly Library, Designations, Summary, and Measurement Summary).
- **Apps likely affected**:
  - `hcui` / Estimation MEP (Audit Trail, Designations, Assembly Library)
  - `livecount` / LiveCount (Summary, Measurement Summary)
- **Localisation files**: NL and FR translation bundles must be updated with the five new string keys.
- **DevExtreme DataGrid**: Column resizing APIs (`columnAutoWidth`, `allowColumnResizing`, context menu configuration) were referenced in HON-36507.

---

## Open Questions

1. **Double-click target precision**: Does "double click on the arrow nearby the column" mean the DevExtreme column separator handle specifically, or any part of the column header area? The visual design does not fully clarify.
2. **Column width persistence mechanism**: Is the existing column-width state stored client-side (localStorage/sessionStorage) or via a user-preference API? The story does not specify, and the mechanism used in HON-36507 should be confirmed before implementation.
3. **Scope of NL translations**: The requirement states "In LiveCount all options are translated to Dutch." Does this include Sort Ascending/Descending/Clear Sorting if they were not previously translated, or only the new Fit Content strings?
4. **FR translations for Audit Trail / Assembly Library / Designations**: The translations table includes FR for all five strings, but only LiveCount is explicitly mentioned for translation requirements. Should FR Fit Content strings also be applied in the Estimation MEP views?
5. **Assignee / ownership**: The story is currently unassigned. Which team (Estimation MEP or LiveCount) is responsible for delivery?

---

*Generated by Jira Analyst agent on 2026-03-25 from HON-36641*
