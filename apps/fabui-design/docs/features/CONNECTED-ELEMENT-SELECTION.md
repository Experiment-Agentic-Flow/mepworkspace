# Connected Element Selection Feature

## Overview

The Connected Element Selection feature allows users to incrementally select connected MEP elements (pipes, conduits, ducts, fittings) in the 3D viewer by using keyboard shortcuts. This enables quick selection of pipe runs, conduit systems, and other connected assemblies.

## Keyboard Shortcuts

| Key           | Action          | Description                                                                                  |
| ------------- | --------------- | -------------------------------------------------------------------------------------------- |
| **Tab**       | Grow forward    | Adds the next connected element (expands from the end of the chain)                         |
| **Shift+Tab** | Grow backward   | Adds the next connected element from the start of the chain                                   |
| **D**         | Debug           | Logs detailed properties of selected elements to the console (development only)              |

## How to Use

1. **Select an element** - Click on a pipe, conduit, fitting, or other MEP element in the 3D viewer
2. **Press Tab** - Adds the next connected element along the run (from the chain end)
3. **Keep pressing Tab** - Continues adding elements along the run
4. **Press Shift+Tab** - Grows from the start of the chain (or undoes one step when reversing direction — see viewer overlay behavior)
5. **Visual feedback** - The selection overlay shows counts and, in development builds (or with `?debugGrow=1`), the resolver **tier** used for that step

### Example Workflow

```
Initial:          [Element A] selected
Press Tab:        [Element A] → [Element B] selected (2 total)
Press Tab:        [Element A] → [Element B] → [Element C] selected (3 total)
Press Shift+Tab:  Depends on growth stack / undo-on-reverse (see Viewer3dComponent.growSelection)
```

## Technical Implementation

### Data Model

Connection metadata usually appears on fabrication exports as `Element Unique ID` and `Connection connected object ID-{1-4}`. The index reads these from **any** property set (not only `"Data"`), so IFC-style or alternate pset names still participate in the connection graph.

### Algorithm

1. **Selection chain**: `Viewer3dComponent` maintains `selectionChain` and `growthStack` (undo-on-reverse when switching Tab direction).
2. **Next element**: Each step calls `ConnectedElementResolverService.getNextConnectedElements(chain, direction, chain)`, which ensures `ConnectivityIndexService` is built for the loaded model.
3. **Tiered resolution** (first match wins): system name (pipes) → connection graph by unique ID → geometric proximity from parsed connection points → system template / group adjacency → bounding-box adjacency (with scoring).
4. **Entity lookup**: Uses precomputed `uniqueIdToEntityId` from the index — no brute-force entity-ID scanning.

### Westminster / large-model debugging

Add **`?debugGrow=1`** to the URL when loading a Westminster-related model to log index stats and sample `getProperties` summaries once (see `Viewer3dComponent.maybeRunWestminsterGrowDiagnostics`).

### Key Files

| File                                                                                           | Purpose                                                |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| `libs/fabui-design/viewer-3d/feature/src/lib/viewer-3d.component.ts`                           | Keyboard handling, Tab grow selection, selection chain management |
| `libs/fabui-design/shared/data-access/src/lib/services/assembly/connected-element-resolver.service.ts` | Tier-based `getNextConnectedElements()` used by Tab grow and path tools |
| `libs/fabui-design/shared/data-access/src/lib/services/assembly/connectivity-index.service.ts`   | Builds connection graph and parses fabrication / IFC-style properties |

## Known Issues & Limitations

### Current Limitations

1. **Stops at certain elements**: The selection chain may stop before reaching the end of a pipe run

   - **Possible causes**:
     - Element's `Connection connected object ID-X` property is set to "N/A"
     - The connected element's `Element Unique ID` doesn't exist in the model
     - Sparse geometry / missing system template so lower tiers cannot infer a neighbor

   - **Workaround**: Select a different starting element and try again

2. **Starting element dependency**: The behavior may vary depending on which element is selected first

   - Elements at the "middle" of a run work best as starting points
   - Elements at endpoints may only have connections in one direction

3. **Performance**: Index build runs once per model load; each Tab step resolves in roughly constant time against the graph (plus occasional on-demand bbox work for lower tiers).

4. **Branches (tees)**: When multiple unselected connections exist, tier order and scoring choose one candidate; ambiguous tees may need a different seed selection.

5. **Connection slot ambiguity**: Slots 1–4 don't always align with physical "forward"; higher tiers use geometry and chain direction where possible.

### Debug Information

When troubleshooting, press **'D'** to log element properties. For Westminster Pipe Demo loads, add **`?debugGrow=1`** to the URL to print connectivity index stats and sample property-set summaries once in the console.

Look for connection-related keys in property sets (not only `"Data"`):

```javascript
// In the "Data" property set:
{
  "name": "Element Unique ID",
  "value": "b51c2770-4f01-40a8-8c9c-de2a3e52fef0-00487b0a"  // This element's ID
}
{
  "name": "Connection connected object ID-1",
  "value": "b51c2770-4f01-40a8-8c9c-de2a3e52fef0-00487b0d"  // Connected element's ID
}
{
  "name": "Connection connected object ID-2",
  "value": "N/A"  // No connection at port 2
}
```

## Future Improvements

### Planned Enhancements

- [ ] **Select entire run**: Single key to select ALL connected elements at once
- [ ] **Undo last**: Key to remove the last added element from selection
- [ ] **Bi-directional select**: Option to grow in both directions simultaneously
- [ ] **Visual highlighting**: Different colors for "forward" vs "backward" elements
- [ ] **Performance optimization**: Build connectivity graph on model load instead of on-demand scanning
- [ ] **Branch handling**: Better support for tees, crosses, and branching pipe systems

### Investigation Needed

- [ ] Why do some connections stop early? (Missing unique IDs? Out-of-range entities?)
- [ ] Can we pre-build a connectivity index when the model loads?
- [ ] Should we show visual indicators of connection directions in the viewer?

## Console Debug Output

When growing selection, you'll see logs like:

```
[Viewer3D] Growing selection forward from 3 elements
[Viewer3D] Chain order: [174 -> 369 -> 368]
[ViewerIntegration] Getting next connected elements (forward) from 3 selected
[ViewerIntegration] Looking for element with unique ID: 577ee002-68d4-4eb2-...
[ViewerIntegration] Found entity 178 for forward connection
[Viewer3D] Added 1 element(s), total: 4
[Viewer3D] New chain: [174 -> 369 -> 368 -> 178]
```

If it stops:

```
[ViewerIntegration] No unselected connections found in forward direction
[Viewer3D] No more elements to add in forward direction
```

## Related Documentation

- [3D Viewer Integration](../architecture/3d-viewer-service-refactor-summary.md)
- [IFC Model Loading Investigation](../troubleshooting/ifc-model-loading-investigation.md)

---

**Last Updated**: January 2026
**Feature Status**: In Development / Experimental
