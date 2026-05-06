# Creation Flows

Detailed step-by-step documentation for each creation and editing flow in the 3D Viewer.

---

## Assembly Creation (Standard)

Triggered from the Assemblies tab via the "+ Assembly" button.

### Entry sequence

```
User clicks "+ Assembly"
  └─ assemblies-tab.onShowCreateForm()
       ├─ editingAssembly → null
       ├─ showCreateForm → true
       ├─ generatePreview()
       ├─ sm.enterAssemblyCreation()            [Default/AssemblyMode → AssemblyCreation]
       └─ viewerIntegration.enterAssemblyCreationMode(allAssemblies)
            ├─ Collects element IDs from ALL existing assemblies
            ├─ Marks those elements as transparent (opacity: 0)
            └─ Stores IDs in creationModeHiddenIds
```

### During creation

- **Selection mode**: `part` — user clicks individual elements in the 3D viewer
- **Transparency rule**: Active — existing assembly elements are ghosted and non-selectable
- **Form**: Shows name (auto-incremented prefix + number), domain (auto-detected), color (auto-assigned), and optional WP assignment
- **Viewer selection events** flow through `interceptSelection()` which filters out assigned (ghosted) elements

### Submit sequence (Create & Continue)

```
User fills form → clicks "Create & Continue"
  └─ assemblies-tab.onFormSubmitted(formData)
       ├─ Builds AssemblyCreateRequest { name, elementIds, domain, color, workPackageId }
       ├─ assemblyFacade.createAssembly(request)
       └─ Remains in creation mode (form stays open)

       [Backend responds → createAssemblySuccess$]
       ├─ creationError → null
       ├─ showCreateSuccess(name, id)                    [3.5s toast]
       ├─ viewerIntegration.addToCreationModeHiddenElements(assembly.itemIds, assemblyColor)
       │    └─ Newly created assembly's parts become transparent ghosts (25% opacity, assembly color)
       ├─ IF pendingAssemblyWpId is set:
       │    ├─ assemblyFacade.assignAssemblyToWorkPackage(id, wpId)
       │    └─ sm.clearPendingAssemblyWpId()
       │  ELSE:
       │    └─ autoAssignToWorkPackage(assembly)
       │         ├─ Checks if parts were loose elements in a WP
       │         ├─ If all from same WP → auto-assign assembly + remove loose parts
       │         └─ If from multiple WPs → show warning
       ├─ viewerIntegration.clearViewerSelection()
       └─ assemblyFacade.clearSelectedElements()
```

### Cancel / Exit

```
User clicks "Cancel" on form
  └─ assemblies-tab.onCancelCreate()
       ├─ Reset form state (editingAssembly, errors, toasts)
       ├─ showCreateForm → false
       ├─ sm.exitAssemblyCreation()              [AssemblyCreation → AssemblyMode]
       └─ viewerIntegration.exitAssemblyCreationMode()
            ├─ Clears transparency (restores all element colors)
            └─ Reapplies current color-by mode

User clicks "Close" on focus bar
  └─ viewer-breadcrumb.onClose()
       ├─ sm.exitAssemblyCreation()              [AssemblyCreation → AssemblyMode]
       └─ viewer-3d.onBreadcrumbNavigated()
            └─ modelPanel.cancelCreation()
                 └─ model-panel-content.cancelActiveCreation()
                      └─ Resets form UI + exits viewer creation mode

External cleanup (effect in assemblies-tab):
  └─ When sm.isCreationMode() becomes false while showCreateForm is true
       └─ Resets form state without re-transitioning state machine
```

---

## Assembly Creation (from WP Focus)

Triggered from within a focused Work Package card via the embedded "Assembly" button.

### Entry sequence

```
User is in WP Focus → clicks "Assembly" button inside WP card
  └─ work-package-list-item.onCreateAssemblyInWp()
       └─ emits createAssemblyRequested(wpId)
            └─ (bubbles through WP list → WP tab → model-panel-content → model-panel)

  work-packages-tab.onCreateAssemblyInWp(wpId)
       ├─ sm.setPendingAssemblyWpId(wpId)        [Stores target WP for auto-assign]
       └─ emits createAssemblyInWpRequested

  model-panel.onCreateAssemblyInWp()
       ├─ activeView → 'assemblies'              [Switches side panel to Assemblies tab]
       └─ contentComponent.openAssembliesCreate()
            └─ assemblyFacade.startAssemblyCreation()
```

### During creation

Identical to standard Assembly Creation. The `pendingAssemblyWpId` signal is transparent to the user and the creation form.

### Submit sequence

Same as standard Assembly Creation, but the `pendingAssemblyWpId` check in `createAssemblySuccess$` fires:

```
[createAssemblySuccess$]
  ├─ pendingAssemblyWpId is "WP-001"
  ├─ assemblyFacade.assignAssemblyToWorkPackage(newAssembly.id, "WP-001")
  └─ sm.clearPendingAssemblyWpId()
```

The new assembly is immediately associated with the originating work package.

---

## Assembly Edit

Triggered from the pencil icon on an assembly list item.

### Entry sequence

```
User clicks pencil icon on assembly
  └─ assemblies-tab.onAssemblyEdit(assembly)
       ├─ assemblyFacade.setActiveAssembly(assembly.id)
       ├─ editingAssembly → assembly
       ├─ sm.enterAssemblyCreation()             [AssemblyMode → AssemblyCreation]
       ├─ viewerIntegration.enterAssemblyCreationMode(otherAssemblies)
       │    └─ All assemblies EXCEPT the editing one become transparent
       ├─ assemblyFacade.setSelectedElements(assembly.itemIds)
       ├─ viewerIntegration.selectElementsInViewer(assembly.itemIds)
       └─ showCreateForm → true (form pre-populated with assembly data)
```

### During edit

- User can add or remove parts by clicking in the viewer
- Existing assembly parts are pre-selected and highlighted
- All other assemblies are transparent and non-selectable
- Form shows the assembly's current name, domain, and color

### Submit sequence

```
User modifies parts → clicks "Save"
  └─ assemblies-tab.onFormSubmitted(formData)
       ├─ Detects editingAssembly is set → EDIT path
       ├─ Builds AssemblyUpdateRequest { assemblyId, name, elementIds, color }
       ├─ assemblyFacade.updateAssembly(request)
       ├─ editingAssembly → null
       ├─ showCreateForm → false
       ├─ sm.exitAssemblyCreation()              [AssemblyCreation → AssemblyMode]
       └─ viewerIntegration.exitAssemblyCreationMode()
```

---

## Work Package Creation

Triggered from the Work Packages tab via the "+ Work Package" button.

### Entry sequence

```
User clicks "+ Work Package"
  └─ work-packages-tab.onShowCreateForm()
       ├─ editingWorkPackage → null
       ├─ Captures pre-existing viewer selection
       ├─ showForm → true
       └─ enterWpFormMode()
            ├─ Collects element IDs from ALL other WPs (loose parts + assembly parts)
            ├─ sm.enterWorkPackageCreation()      [WorkPackageMode → WorkPackageCreation]
            ├─ sm.updateExpansionMaps()
            ├─ viewerIntegration.setWpAssemblyExpansionMap()
            └─ viewerIntegration.enterAssemblyCreationMode([], excludeIds)
                 └─ Already-assigned elements become transparent
```

### During creation

- **Selection mode**: `assembly` — user clicks parts but selection expands to entire assemblies
- **Transparency rule**: Active — elements already assigned to other WPs are ghosted at 25% opacity with their assembly color; unassigned assembly elements are shown at full brightness with their assembly colors so the user can see which assemblies are available
- **Form**: Has three sections:
  1. **Details** — name, dates, color, description
  2. **Assemblies** — assign assemblies to this WP (selected via viewer or dropdown)
  3. **Loose elements** — assign individual elements not part of any assembly

### Submit sequence (Create & Continue)

```
User fills form → clicks "Create & Continue"
  └─ work-packages-tab.onFormCreated(formData)
       ├─ Builds WorkPackageCreateRequest { name, startDate, endDate, color, description }
       ├─ Stores formData as pendingFormData (for post-create assignments)
       └─ assemblyFacade.createWorkPackage(request)

       [Backend responds → createWorkPackageSuccess$]
       ├─ applyAssignments(wpId, formData)
       │    ├─ For each assemblyId → assemblyFacade.assignAssemblyToWorkPackage()
       │    └─ For looseElementIds → assemblyFacade.addLoosePartsToWorkPackage()
       ├─ Collect all element IDs from formData
       ├─ viewerIntegration.addToCreationModeHiddenElements(ids)
       │    └─ Newly created WP's elements become transparent
       ├─ exitFormMode({ preserveSuccessToast: true })
       ├─ showCreateSuccess(name, id)             [3.5s toast]
       ├─ assemblyFacade.clearSelectedElements()
       └─ viewerIntegration.clearViewerSelection()
```

### Cancel / Exit

```
User clicks "Cancel" on form
  └─ work-packages-tab.onCancelForm()
       └─ exitFormMode()
            ├─ Reset state (editingWP, selectedId, showForm, toasts)
            ├─ sm.exitWorkPackageCreation()       [WorkPackageCreation → WorkPackageMode]
            ├─ viewerIntegration.clearWpAssemblyExpansionMap()
            ├─ viewerIntegration.exitAssemblyCreationMode()
            └─ assemblyFacade.clearSelectedElements()
```

---

## Work Package Edit

Triggered from the pencil icon on a WP list item.

### Entry sequence

```
User clicks pencil icon on work package
  └─ work-packages-tab.onEditWorkPackage(wp)
       ├─ editingWorkPackage → wp
       ├─ selectedWorkPackageId → null
       ├─ assemblyFacade.clearSelectedElements()
       ├─ showForm → true (form pre-populated)
       └─ enterWpFormMode()
            ├─ excludeIds = all OTHER WPs' elements (not the editing one)
            ├─ sm.enterWorkPackageCreation()
            ├─ viewerIntegration.enterAssemblyCreationMode([], excludeIds)
            └─ Pre-selects the editing WP's existing loose elements in the viewer
```

### During edit

- Form has per-section "Save" buttons (details, assemblies, loose elements)
- Each section can be saved independently
- The editing WP's own elements remain visible; all others are transparent

### Submit sequence (per-section)

```
Details section → onDetailsSubmitted(data)
  └─ assemblyFacade.updateWorkPackage({ workPackageId, name, dates, color, description })

Assemblies section → onAssembliesSubmitted(data)
  └─ Diff current vs. new assembly IDs
       ├─ Added → assemblyFacade.assignAssemblyToWorkPackage()
       └─ Removed → assemblyFacade.removeAssemblyFromWorkPackage()

Loose elements section → onLooseElementsSubmitted(data)
  └─ Diff current vs. new element IDs
       ├─ Added → assemblyFacade.addLoosePartsToWorkPackage()
       └─ Removed → assemblyFacade.removeLoosePartsFromWorkPackage()
```

---

## WP Focus → Assembly Interaction

When a WP is focused, the WP list item card expands to show contained assemblies as interactive components.

### Assembly click (within WP Focus)

```
User clicks an assembly inside the focused WP card
  └─ work-package-list-item.onAssemblyClicked(assembly)
       └─ (bubbles to) work-packages-tab.onAssemblyClickedInWp(assembly)
            └─ viewerIntegration.highlightAssembly(assembly)
                 ├─ Selects assembly's elements in 3D viewer
                 └─ Zooms camera to fit
```

### Assembly edit (within WP Focus)

```
User clicks pencil icon on an assembly inside the focused WP card
  └─ work-package-list-item.onAssemblyEdit(assembly)
       └─ (bubbles to) model-panel.onAssemblyEditFromWp(assembly)
            └─ activeView → 'assemblies' (switches to Assemblies tab)
```

---

## External Exit Paths

### "Done" button (panel header)

```
User clicks "Done" in the panel header
  └─ model-panel.exitCurrentMode()
       ├─ Detects current state (Focus or Creation)
       ├─ Calls the matching sm.exit...() method
       ├─ If was creation → cancelCreation() (resets form)
       └─ sm.applyVisualRules() to restore parent mode's visuals
```

### Panel close

```
User closes the side panel
  └─ model-panel.close()
       ├─ activeView → 'models' (prevents re-entering panel mode)
       └─ contentComponent.resetViewerState()
            ├─ If in creation mode → cancelActiveCreation()
            └─ Loops sm.exit...() until state is Default
                 └─ applyCurrentVisualRules()
```

### Focus bar close

```
User clicks "Close" on the focus bar
  └─ viewer-breadcrumb.onClose()
       ├─ Exits one level back (focus → panel mode, creation → panel mode)
       ├─ sm.applyVisualRules()
       └─ If was creation mode → viewer-3d.onBreadcrumbNavigated()
            └─ modelPanel.cancelCreation()
```

---

## Reactive Cleanup Effects

Both tab components have `effect()` blocks that watch `sm.isCreationMode()`:

```typescript
effect(
  () => {
    const inCreation = sm.isCreationMode();
    if (!inCreation && this.showForm()) {
      // Clean up form UI without re-transitioning the state machine
      this.showForm.set(false);
      this.editingItem.set(null);
      this.dismissSuccessToast();
    }
  },
  { allowSignalWrites: true }
);
```

This ensures that when the state machine exits creation mode from an external path (focus bar, "Done" button, panel close), the tab's form UI is properly cleaned up even though the tab's own cancel method wasn't called directly.

---

## State Machine Signals Summary

| Signal                   | Type                 | Purpose                                       |
| ------------------------ | -------------------- | --------------------------------------------- |
| `currentState`           | `ViewerState`        | The active state                              |
| `context`                | `ViewerStateContext` | Focused IDs, names, WP origin flag            |
| `stateConfig`            | `ViewerStateConfig`  | Derived config for current state              |
| `colorByMode`            | `ColorByMode`        | What colorization scheme to apply             |
| `selectionMode`          | `SelectionMode`      | How clicks are interpreted                    |
| `silentFilterActive`     | `boolean`            | Whether non-focused elements should be hidden |
| `transparencyRuleActive` | `boolean`            | Whether assigned elements should be ghosted   |
| `isFocusMode`            | `boolean`            | WP Focus or Assembly Focus                    |
| `isCreationMode`         | `boolean`            | WP Creation or Assembly Creation              |
| `focusedWorkPackageId`   | `string \| null`     | The currently focused WP                      |
| `focusedAssemblyId`      | `string \| null`     | The currently focused assembly                |
| `focusedItemName`        | `string \| null`     | Display name for the focus bar                |
| `pendingAssemblyWpId`    | `string \| null`     | WP to auto-assign next created assembly to    |
| `bomGroupingMode`        | `BomGroupingMode`    | How the BOM should group its rows             |
| `breadcrumbs`            | `BreadcrumbItem[]`   | Navigation trail for current state depth      |
