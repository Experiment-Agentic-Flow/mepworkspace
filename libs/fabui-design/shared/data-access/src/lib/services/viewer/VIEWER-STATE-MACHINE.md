# 3D Viewer State Machine

## Overview

The 3D Viewer operates using a **7-state state machine** governed by `ViewerStateMachineService`. Rather than a single default view, the viewer dynamically adjusts its rendering pipeline, selection logic, UI overlays, and BOM grouping based on the user's current activity.

All viewer behavior is derived from the current state. Components should use the service's transition methods instead of directly manipulating viewer flags.

### Key source files

| File                               | Role                                                            |
| ---------------------------------- | --------------------------------------------------------------- |
| `viewer-state.model.ts`            | Enum, configs, valid transitions                                |
| `viewer-state-machine.service.ts`  | Singleton service (state, transitions, visual rule application) |
| `viewer-integration.service.ts`    | Low-level viewer commands (colorize, filter, select)            |
| `model-panel-content.component.ts` | Wires tab switches to state transitions                         |
| `assemblies-tab.component.ts`      | Assembly list, focus, creation                                  |
| `work-packages-tab.component.ts`   | Work Package list, focus, creation                              |

---

## The 7 Viewer States

### 1. Default

The base state when initially opening a 3D model.

| Property          | Value                                   |
| ----------------- | --------------------------------------- |
| **Trigger**       | Standard entry into the 3D model view   |
| **Color-by**      | `default` (original Revit model colors) |
| **Selection**     | `part` (individual elements)            |
| **Silent Filter** | Off                                     |
| **Transparency**  | Off                                     |
| **Tags**          | Off                                     |
| **Auto-zoom**     | No                                      |
| **BOM grouping**  | `flat`                                  |

### 2. Work Package Mode (Panel Open)

Macro-view when managing work packages globally. Entered when the user opens the Work Packages side panel tab.

| Property          | Value                                                 |
| ----------------- | ----------------------------------------------------- |
| **Trigger**       | Opening the Work Package tab in the side panel        |
| **Color-by**      | `workPackages`                                        |
| **Selection**     | `workPackage` (clicking a part selects its entire WP) |
| **Silent Filter** | Off                                                   |
| **Transparency**  | Off                                                   |
| **Tags**          | `wp` (Work Package tags)                              |
| **Auto-zoom**     | No                                                    |
| **BOM grouping**  | `byWorkPackage`                                       |
| **UI**            | Standard panel view, no focus frame                   |

### 3. Work Package Focus

Isolated view for inspecting a single work package. The 3D viewer shows a blue focus frame and a focus bar at the top.

| Property          | Value                                                                                                                                                                                          |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Trigger**       | Clicking the focus (collapse) icon on a WP list item                                                                                                                                           |
| **Color-by**      | `assemblies` (assemblies within the focused WP)                                                                                                                                                |
| **Selection**     | `assembly` (clicking selects entire assemblies)                                                                                                                                                |
| **Silent Filter** | **Active** — only elements belonging to the focused WP are visible; all other elements are hidden (including edges/outlines)                                                                   |
| **Transparency**  | Off                                                                                                                                                                                            |
| **Tags**          | `toggleable`                                                                                                                                                                                   |
| **Auto-zoom**     | Yes — camera fits to the focused WP's elements                                                                                                                                                 |
| **BOM grouping**  | `byAssembly`                                                                                                                                                                                   |
| **Side panel**    | Non-focused WP items are disabled; the focused WP card expands to show contained assemblies as interactive `assembly-list-item` components with edit capability and a "Create Assembly" button |
| **Exit**          | Click the expand icon on the focused WP card, press the "Done" header button, or click Close on the focus bar                                                                                  |

### 4. Work Package Creation

View for bundling assemblies and loose parts into a new work package.

| Property          | Value                                                                                  |
| ----------------- | -------------------------------------------------------------------------------------- |
| **Trigger**       | Clicking the "+ Work Package" button                                                   |
| **Color-by**      | `assemblies`                                                                           |
| **Selection**     | `assembly` (select entire assemblies to assign)                                        |
| **Silent Filter** | Off                                                                                    |
| **Transparency**  | **Active** — elements already assigned to other WPs are transparent and non-selectable |
| **Tags**          | Off                                                                                    |
| **Auto-zoom**     | No                                                                                     |
| **BOM grouping**  | `byAssembly`                                                                           |
| **Side panel**    | WP creation form appears above the WP list                                             |
| **Exit**          | "Cancel" button on the form, or "Close" on the focus bar                               |

**Create & Continue**: After a WP is created successfully, the form resets for the next WP. The newly created WP's elements are added to the transparency set so they can't be re-selected.

### 5. Assembly Mode (Panel Open)

Macro-view when managing assemblies globally. Entered when the user opens the Assemblies side panel tab.

| Property          | Value                                                    |
| ----------------- | -------------------------------------------------------- |
| **Trigger**       | Opening the Assemblies tab in the side panel             |
| **Color-by**      | `assemblies`                                             |
| **Selection**     | `assembly` (clicking a part selects its entire assembly) |
| **Silent Filter** | Off                                                      |
| **Transparency**  | Off                                                      |
| **Tags**          | `assembly` (Assembly tags)                               |
| **Auto-zoom**     | No                                                       |
| **BOM grouping**  | `byAssembly`                                             |
| **UI**            | Standard panel view, no focus frame                      |

### 6. Assembly Focus

Isolated view for validating a specific assembly (spool). The 3D viewer shows a blue focus frame.

| Property          | Value                                                                                                          |
| ----------------- | -------------------------------------------------------------------------------------------------------------- |
| **Trigger**       | Clicking the focus (collapse) icon on an assembly list item                                                    |
| **Color-by**      | `default` (original model colors for the isolated parts)                                                       |
| **Selection**     | `part` (part-level selection within the assembly)                                                              |
| **Silent Filter** | **Active (strict)** — only elements belonging to the focused assembly are visible                              |
| **Transparency**  | Off                                                                                                            |
| **Tags**          | `all` (dimensions and assembly/spool tags auto-displayed)                                                      |
| **Auto-zoom**     | Yes — camera fits to the assembly's elements                                                                   |
| **BOM grouping**  | `singleAssembly`                                                                                               |
| **Side panel**    | Non-focused assembly items are disabled                                                                        |
| **Exit**          | Click the expand icon on the focused assembly, press the "Done" header button, or click Close on the focus bar |
| **Return target** | If entered from WP Focus, exits back to WP Focus (not Assembly Mode)                                           |

### 7. Assembly Creation

Granular view for picking loose parts to build a new assembly (spool).

| Property          | Value                                                                                         |
| ----------------- | --------------------------------------------------------------------------------------------- |
| **Trigger**       | Clicking the "+ Assembly" button, or "Assembly" button within a focused WP card               |
| **Color-by**      | `default` (standard model colors + selection highlighting)                                    |
| **Selection**     | `part` (individual elements; supports Shift for pathing, Ctrl for multi-select)               |
| **Silent Filter** | Off                                                                                           |
| **Transparency**  | **Active** — elements already assigned to other assemblies are transparent and non-selectable |
| **Tags**          | Off                                                                                           |
| **Auto-zoom**     | No                                                                                            |
| **BOM grouping**  | `byAssembly` (for context in the BOM)                                                         |
| **Side panel**    | Assembly creation form appears above the assembly list                                        |
| **Exit**          | "Cancel" button on the form, or "Close" on the focus bar                                      |

**Create & Continue**: After an assembly is created, the form resets and the newly created assembly's elements become transparent. If `pendingAssemblyWpId` is set (assembly created from within a WP), the new assembly is auto-assigned to that WP.

---

## State Transition Graph

```
                    ┌───────────────────────────────────────────────────┐
                    │                                                   │
                    ▼                                                   │
              ┌─────────┐      ┌──────────────┐      ┌──────────────┐  │
              │ Default │─────▶│  WP Mode     │─────▶│  WP Focus    │  │
              │         │      │ (panel open) │◀─────│              │  │
              └────┬────┘      └──┬───────┬───┘      └──────┬───────┘  │
                   │              │       │                  │          │
                   │              │       ▼                  ▼          │
                   │              │  ┌──────────────┐  ┌──────────────┐│
                   │              │  │ WP Creation  │  │Assembly Focus││
                   │              │  │              │  │              ││
                   │              │  └──────────────┘  └──────────────┘│
                   │              │                                     │
                   │              │◀────────────────────────────────────┘
                   │              │
                   ▼              ▼
              ┌──────────────┐
              │Assembly Mode │─────────────────────────┐
              │ (panel open) │◀─────┐                   │
              └──┬───────────┘      │                   │
                 │                  │                   ▼
                 ▼                  │          ┌──────────────────┐
            ┌──────────────┐       │          │Assembly Creation │
            │Assembly Focus│       │          │                  │
            │              │───────┘          └──────────────────┘
            └──────────────┘
```

### Valid transitions table

| From                | To                                                           |
| ------------------- | ------------------------------------------------------------ |
| Default             | WorkPackageMode, AssemblyMode                                |
| WorkPackageMode     | Default, WorkPackageFocus, WorkPackageCreation, AssemblyMode |
| WorkPackageFocus    | WorkPackageMode, AssemblyFocus                               |
| WorkPackageCreation | WorkPackageMode                                              |
| AssemblyMode        | Default, AssemblyFocus, AssemblyCreation, WorkPackageMode    |
| AssemblyFocus       | WorkPackageFocus (if entered from WP), AssemblyMode          |
| AssemblyCreation    | AssemblyMode                                                 |

---

## Core Architectural Concepts

### Silent Filter

When a user enters a Focus mode, the viewer hides non-relevant elements at the rendering level. This is completely independent of the user's manual filter UI — exiting focus restores the exact previous view.

**Implementation**: `ViewerIntegrationService.applyFilter()` uses native model visibility APIs (`setVisibility` / `setEntityVisibility`) to fully hide elements including edges and outlines, falling back to `opacity: 0` colorization if native APIs aren't available. Hidden element IDs are tracked in `silentFilterHiddenIds`.

The `focusedElementIdSet` in the state machine stores which elements belong to the focused entity. `interceptSelection()` uses this set to reject clicks on elements outside the focused entity.

### Transparency Rule

During Creation modes, context is needed but shouldn't get in the way. Elements already assigned to other assemblies or WPs become nearly transparent and **non-selectable** (raycasting/pointer events disabled for those specific meshes).

**Implementation**: `ViewerStateMachineService.applyVisualRules()` handles the transparency rule — when `colorByMode` is not `'default'`, assigned elements are colorized at 25% opacity with their assembly color; otherwise they are ghosted. The state machine's `assignedElementIds` set tracks which elements to exclude. `interceptSelection()` filters out these IDs during creation modes.

**Create & Continue**: When a new entity is created and the user continues in creation mode, the newly created entity's element IDs are added to the assigned set and rendered as transparent ghosts (25% opacity in their assembly color) via `addToCreationModeHiddenElements(elementIds, assemblyColor)`.

### Selection Interception

Depending on the state, a standard part click (`partId`) is intercepted and elevated to select its parent grouping. The `interceptSelection()` method on `ViewerStateMachineService` transforms raw selection events:

| Selection Mode | Behavior                                                                                         |
| -------------- | ------------------------------------------------------------------------------------------------ |
| `part`         | Direct pass-through (individual elements)                                                        |
| `assembly`     | Expands selection to all elements in the clicked element's assembly using `assemblyExpansionMap` |
| `workPackage`  | Expands selection to all elements in the clicked element's work package using `wpExpansionMap`   |

### Visual Rule Application

`applyVisualRules()` is the single entry point where all visual effects are applied after a state transition. Execution order:

1. **Update expansion maps** — ensures selection interception has current data
2. **Build focused-element set** — for silent filter rejection
3. **Reset** — `showAllElements()` + `clearAllColors()`
4. **Colorization** — apply color-by mode (assemblies, WPs, status, or default)
5. **Silent Filter** — hide non-focused elements (overrides colors with full hide)
6. **Transparency Rule** — ghost assigned elements (in creation modes)
7. **Auto-zoom** — fit camera to focused elements

### Focus UI

When `isFocusMode()` or `isCreationMode()` returns true, the viewer displays:

- A **blue focus frame** (`#019aeb`) border around the 3D viewer area
- A **focus bar** at the top of the viewer with the mode label and a "Close" button
- A **"Done" button** in the side panel header that exits one level back without closing the panel

In Assembly/WP Mode (non-focus states), no frame or bar is shown — these modes are visually identical to Default except for colorization and selection behavior.

---

## Context Tracking

The `ViewerStateContext` tracks state-specific metadata:

| Field                  | Purpose                                                                   |
| ---------------------- | ------------------------------------------------------------------------- |
| `focusedWorkPackageId` | ID of the focused WP (in WP Focus mode)                                   |
| `focusedAssemblyId`    | ID of the focused assembly (in Assembly Focus mode)                       |
| `focusedItemName`      | Display name shown in the focus bar                                       |
| `previousUserFilter`   | Reserved for restoring user filters after focus exit                      |
| `assemblyFocusFromWp`  | Whether Assembly Focus was entered from WP Focus (determines exit target) |

Additionally, `pendingAssemblyWpId` (separate signal) tracks which WP a newly created assembly should be auto-assigned to when creating assemblies from within a WP focus.

---

## Color Palette

Assemblies and Work Packages share the same `ASSEMBLY_COLORS` palette (defined in `assembly.model.ts`) but pick from opposite ends:

- **Assemblies** pick sequentially from the **start** of the palette
- **Work Packages** pick sequentially from the **end** of the palette (reversed array)

The palette is ordered to maximize visual distinction between consecutive picks from either direction.

---

## Component Interaction Summary

```
model-panel.component
├── activeView signal (controls which tab is rendered)
├── headerActions (includes "Done" button when in focus/creation modes)
├── exitCurrentMode() — state machine exit + visual rule reapplication
│
└── model-panel-content.component
    ├── effect(activeView) — triggers enterAssemblyMode/enterWorkPackageMode
    ├── resetViewerState() — called on panel close
    │
    ├── assemblies-tab.component
    │   ├── onShowCreateForm() → sm.enterAssemblyCreation()
    │   ├── onCancelCreate() → sm.exitAssemblyCreation()
    │   ├── onAssemblyFocus() → sm.focusAssembly()
    │   ├── onExitAssemblyFocus() → sm.exitAssemblyFocus()
    │   └── createAssemblySuccess$ → auto-assign if pendingAssemblyWpId set
    │
    └── work-packages-tab.component
        ├── onShowCreateForm() → sm.enterWorkPackageCreation()
        ├── onCancelForm() → sm.exitWorkPackageCreation()
        ├── onWorkPackageFocus() → sm.focusWorkPackage()
        ├── onExitWorkPackageFocus() → sm.exitWorkPackageFocus()
        ├── onCreateAssemblyInWp() → sets pendingAssemblyWpId, emits up
        └── createWorkPackageSuccess$ → hides new WP elements, resets form
```
