# Connected Element Selection Feature

## Overview

The Connected Element Selection feature allows users to incrementally select connected MEP elements (pipes, conduits, ducts, fittings) in the 3D viewer by using keyboard shortcuts. This enables quick selection of pipe runs, conduit systems, and other connected assemblies.

## Keyboard Shortcuts

| Key   | Action        | Description                                                                                  |
| ----- | ------------- | -------------------------------------------------------------------------------------------- |
| **R** | Grow Forward  | Adds the next connected element to the selection (expands from the "end" of the chain)       |
| **T** | Grow Backward | Adds the previous connected element to the selection (expands from the "start" of the chain) |
| **D** | Debug         | Logs detailed properties of selected elements to the console (development only)              |

## How to Use

1. **Select an element** - Click on a pipe, conduit, fitting, or other MEP element in the 3D viewer
2. **Press 'R'** - Adds the next connected element in one direction
3. **Keep pressing 'R'** - Continues adding elements along the run
4. **Press 'T'** - Adds elements in the opposite direction
5. **Visual feedback** - Toast notifications show the count of selected elements

### Example Workflow

```
Initial:     [Element A] selected
Press R:     [Element A] → [Element B] selected (2 total)
Press R:     [Element A] → [Element B] → [Element C] selected (3 total)
Press T:     [Element Z] → [Element A] → [Element B] → [Element C] selected (4 total)
```

## Technical Implementation

### Data Model

Elements have connection data stored in the "Data" property set with these key properties:

| Property                           | Description                                           |
| ---------------------------------- | ----------------------------------------------------- |
| `Element Unique ID`                | Unique identifier for the element (GUID format)       |
| `Connection connected object ID-1` | ID of element connected at port 1                     |
| `Connection connected object ID-2` | ID of element connected at port 2                     |
| `Connection connected object ID-3` | ID of element connected at port 3 (for tees, crosses) |
| `Connection connected object ID-4` | ID of element connected at port 4 (for crosses)       |

### Algorithm

1. **Selection Chain Tracking**: The component maintains a `selectionChain` array that preserves the order elements were added
2. **Forward Growth (R key)**:
   - Looks at elements at the END of the chain
   - Finds all connections (ports 1-4) that aren't already selected
   - Adds the first unselected connection to the end of the chain
3. **Backward Growth (T key)**:
   - Looks at elements at the START of the chain
   - Finds all connections (ports 1-4) that aren't already selected
   - Adds the first unselected connection to the beginning of the chain
4. **Entity Lookup**: Scans model entities to find the element matching the target `Element Unique ID`

### Key Files

| File                                                                                           | Purpose                                                |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| `libs/fabui-design/viewer-3d/feature/src/lib/viewer-3d.component.ts`                           | Keyboard handling, selection chain management          |
| `libs/fabui-design/shared/data-access/src/lib/services/assembly/viewer-integration.service.ts` | `getNextConnectedElements()` - core connectivity logic |

## Known Issues & Limitations

### Current Limitations

1. **Stops at certain elements**: The selection chain may stop before reaching the end of a pipe run

   - **Possible causes**:
     - Element's `Connection connected object ID-X` property is set to "N/A"
     - The connected element's `Element Unique ID` doesn't exist in the model
     - Entity ID is outside the scan range (currently 1-1000)
   - **Workaround**: Select a different starting element and try again

2. **Starting element dependency**: The behavior may vary depending on which element is selected first

   - Elements at the "middle" of a run work best as starting points
   - Elements at endpoints may only have connections in one direction

3. **Performance**: For large models, scanning entities to find matching unique IDs can be slow

   - Current scan range: entities 1-1000
   - May need optimization for models with more entities

4. **Connection slot ambiguity**: Connection slots (1-4) don't consistently map to "forward" vs "backward" directions
   - The algorithm checks ALL slots and uses chain order to determine direction

### Debug Information

When troubleshooting, press **'D'** to log element properties. Look for:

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
