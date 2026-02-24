# Assembly Creation System Documentation

## Overview

This document describes the MEP assembly creation system integrated into the Corsa 3D viewer. The implementation is adapted from Connect2Fab's proven assembly management capabilities with enhancements for the Corsa platform.

## Architecture

### Core Components

```
┌─────────────────────────────────────────────────────────────┐
│                     3D Viewer Component                      │
│  - User selects elements in 3D view                         │
│  - Viewer events trigger integration service                │
└───────────────────┬─────────────────────────────────────────┘
                    │
        ┌───────────┴────────────┐
        │                        │
┌───────▼──────────┐    ┌───────▼────────────┐
│ Viewer Integration│    │   Assembly Panel UI   │
│     Service       │    │  - List view       │
│  - Event bridge   │    │  - Create form     │
│  - Highlighting   │    │  - Quick actions   │
│  - Isolation      │    └────────┬───────────┘
└───────┬───────────┘             │
        │                         │
        └─────────┬───────────────┘
                  │
        ┌─────────▼─────────────┐
        │    Assembly Facade       │
        │  - Clean API layer    │
        │  - State observables  │
        │  - Action dispatch    │
        └─────────┬──────────────┘
                  │
    ┌─────────────┼─────────────┐
    │             │             │
┌───▼────┐  ┌────▼──────┐  ┌──▼────────┐
│Actions │  │Selectors  │  │ Reducers  │
└───┬────┘  └───────────┘  └──┬────────┘
    │                         │
┌───▼────┐               ┌────▼────────┐
│Effects │               │    State    │
└───┬────┘               └─────────────┘
    │
┌───▼──────────────────┐
│   Services Layer     │
│ - AssemblyCreationService│
│ - RunBuilderService   │
│ - Geometry utilities  │
└──────────────────────┘
```

## File Structure

```
libs/fabui/shared/data-access/src/lib/
├── +state/assembly/
│   ├── assembly.actions.ts       # All assembly-related actions
│   ├── assembly.effects.ts       # Side effects (async operations)
│   ├── assembly.reducer.ts       # State transformations
│   ├── assembly.selectors.ts     # State queries
│   └── assembly.facade.ts        # Public API for components
│
├── models/
│   ├── assembly.model.ts         # Core data models
│   └── assembly-helpers.model.ts # Utility functions
│
├── services/assembly/
│   ├── assembly-creation.service.ts      # Business logic
│   ├── run-builder.service.ts         # Connectivity analysis
│   └── viewer-integration.service.ts  # Viewer bridge
│
└── util/geometry/
    ├── base-math.ts          # Precision math
    └── xyz.ts                # 3D geometry ops

libs/fabui/sandbox/feature/.../viewer-3d/
└── components/assembly-panel/
    ├── assembly-panel.component.ts
    ├── assembly-panel.component.html
    └── assembly-panel.component.scss
```

## Data Models

### IFabItem (Core Hierarchy)

```typescript
interface IFabItem {
  fabItemType: 'model' | 'domain' | 'category' | 'assembly' | 'wp' | 'loose' | 'lc';
  id: string;
  name: string;
  
  // Hierarchy
  children?: IFabItem[];
  parent?: IFabItem;
  
  // Assembly-specific
  domain?: DomainType;
  itemIds?: string[];        // Element IDs in assembly
  assemblyColor?: string;
  fabDataAssembly?: {
    ready: boolean;
    assemblyStatus?: AssemblyStatusType;
  };
  
  // Metadata
  workPackageId?: string;
  totalWeight?: number;
  dimensions?: Bound3d;
  partCount?: number;
}
```

### Assembly Workflow States

```typescript
enum AssemblyStatusType {
  None = 'None',
  ReadyForFabrication = 'Ready For Fabrication',
  InFabrication = 'In Fabrication',
  Fabricated = 'Fabricated',
  Shipped = 'Shipped',
  Installed = 'Installed',
  Mixed = 'Mixed'
}
```

## Key Services

### AssemblyFacade

The main API for components to interact with assembly state.

```typescript
// Observables
facade.allAssemblies$         // All assemblies
facade.activeAssembly$        // Currently active assembly
facade.selectedElementIds$ // Selected elements
facade.currentPreview$     // Preview of pending assembly
facade.loading$            // Loading state

// Actions
facade.loadAssemblyData(modelId)
facade.createAssembly(request)
facade.updateAssembly(request)
facade.deleteAssembly(assemblyId)
facade.setSelectedElements(elementIds)
facade.highlightAssembly(assemblyId, color)
facade.isolateAssembly(assemblyId)
```

### AssemblyCreationService

Business logic for assembly operations.

```typescript
// Generate preview from selection
generatePreview(elements, domain): AssemblyPreview

// Create assembly with validation
createAssembly(request, existingAssemblies, elements): AssemblyCreateResult

// Validate assembly creation
validateAssemblyCreation(request, existingAssemblies, elements): ValidationResult

// Auto-detect potential assemblies
generateSuggestions(elements, domain, existingAssemblies): AssemblySuggestion[]

// Generate names
generateAssemblyName(domain, elementCount): string
generateSequentialName(domain, existingAssemblies, path): string
```

### RunBuilderService

Analyzes connectivity of MEP elements to identify logical groupings.

```typescript
// Analyze parts and find connected runs
analyzeRuns(parts: PartInfo[]): RunAnalysisResult {
  connectedGroups: PartInfo[][];  // Groups of connected parts
  branches: RunBranch[][];        // Branch structure
  totalParts: number;
}
```

**Supported Part Types:**
- straight, transition, elbow, tee, wye, cross
- takeoff, union, cap, flange, valve
- Cable tray components
- Hangers and supports

**Algorithm:**
1. Convert parts to RunPartInfo with connection data
2. Group elements by connectivity (traverse connections)
3. Identify main runs vs branches (parallel/perpendicular analysis)
4. Build hierarchical branch structure

### ViewerIntegrationService

Bridges the 3D viewer with assembly management.

```typescript
// Setup
setViewerInstance(viewer, modelId)

// Selection
updateSelection(elementIds)

// Queries
getElementInfo(elementId): ViewerElementInfo
getElementsInfo(elementIds): ViewerElementInfo[]

// Visualization
highlightElements(elementIds, color)
isolateElements(elementIds)
showAllElements()
zoomToElements(elementIds)

// Assembly helpers
highlightAssembly(assembly)
isolateAssembly(assembly)
zoomToAssembly(assembly)
```

## Geometry Library

### BaseMath

Precision-aware mathematical operations:

```typescript
BaseMath.isEquals(a, b, digits)      // Equality within precision
BaseMath.round(value, digits)        // Round to decimal places
BaseMath.convertDegreesToRadians(deg)
BaseMath.convertInchesToMM(inches)
BaseMath.convertMMToFeet(mm)
```

### AlgXYZ

3D vector algebra operations:

```typescript
AlgXYZ.getLength(vector)                    // Magnitude
AlgXYZ.normalize(vector)                    // Unit vector
AlgXYZ.crossProduct(v1, v2)                 // Cross product
AlgXYZ.dotProduct(v1, v2)                   // Dot product
AlgXYZ.getAngle(v1, v2)                     // Angle between vectors
AlgXYZ.distanceTo(from, to)                 // Distance
AlgXYZ.isParallel(v1, v2)                   // Parallelism check
AlgXYZ.isPerpendicular(v1, v2)              // Perpendicularity check
AlgXYZ.transformBy(point, matrix)           // Matrix transformation
AlgXYZ.intersectWithPlane(point, dir, plane) // Ray-plane intersection
```

### Other Geometry Classes

- **AlgPlane** - Plane operations
- **AlgLine3d** - Line intersection, min distance
- **AlgMatrix3d** - 4x4 transformations, inverse

## Usage Examples

### Creating a Assembly

```typescript
// In a component
constructor() {
  private assemblyFacade = inject(AssemblyFacade);
  
  // Subscribe to state
  this.assemblyFacade.selectedElementCount$
    .pipe(takeUntilDestroyed())
    .subscribe(count => this.selectedCount.set(count));
}

// User selects elements in 3D viewer
onSelectionChanged(elementIds: string[]) {
  this.assemblyFacade.setSelectedElements(elementIds);
}

// Generate preview
onPreviewClick() {
  this.assemblyFacade.generateAssemblyPreview(
    this.selectedElementIds,
    'model-123',
    DomainType.Pipe
  );
}

// Create assembly
onCreateClick() {
  const request: AssemblyCreateRequest = {
    name: 'PIPE-001',
    elementIds: this.selectedElementIds,
    modelId: 'model-123',
    domain: DomainType.Pipe,
    workPackageId: 'wp-456'
  };
  
  this.assemblyFacade.createAssembly(request);
}
```

### Highlighting and Isolation

```typescript
// Highlight a assembly
highlightAssembly(assembly: IFabItem) {
  this.viewerIntegration.highlightAssembly(assembly);
  this.assemblyFacade.highlightAssembly(assembly.id, assembly.assemblyColor);
}

// Isolate a assembly
isolateAssembly(assembly: IFabItem) {
  this.viewerIntegration.isolateAssembly(assembly);
  this.assemblyFacade.isolateAssembly(assembly.id);
}

// Show all
showAll() {
  this.viewerIntegration.showAllElements();
  this.assemblyFacade.showAllAssemblies();
}
```

### Auto-Suggestions

```typescript
// Get assembly suggestions
onGetSuggestionsClick() {
  this.assemblyFacade.getSuggestedAssemblies('model-123', DomainType.Pipe);
}

// In component template
@if (suggestions$ | async; as suggestions) {
  @for (suggestion of suggestions; track suggestion.preview.suggestedName) {
    <div class="suggestion">
      <span>{{ suggestion.preview.suggestedName }}</span>
      <span>{{ suggestion.elementIds.length }} parts</span>
      <span>{{ suggestion.confidence }}% confidence</span>
      <button (click)="acceptSuggestion(suggestion)">Create</button>
    </div>
  }
}
```

## Testing

### Unit Testing Services

```typescript
describe('AssemblyCreationService', () => {
  let service: AssemblyCreationService;
  
  beforeEach(() => {
    service = TestBed.inject(AssemblyCreationService);
  });
  
  it('should generate preview', () => {
    const elements = [mockElement1, mockElement2];
    const preview = service.generatePreview(elements, DomainType.Pipe);
    
    expect(preview.elementCount).toBe(2);
    expect(preview.suggestedName).toContain('PIPE-');
  });
  
  it('should validate assembly creation', () => {
    const request = { name: 'TEST-001', elementIds: ['e1'], ... };
    const result = service.validateAssemblyCreation(request, [], [mockElement]);
    
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });
});
```

### Integration Testing with Facade

```typescript
describe('Assembly Creation Flow', () => {
  let facade: AssemblyFacade;
  let store: MockStore;
  
  beforeEach(() => {
    store = TestBed.inject(MockStore);
    facade = TestBed.inject(AssemblyFacade);
  });
  
  it('should create assembly from selection', (done) => {
    facade.setSelectedElements(['e1', 'e2']);
    facade.createAssembly({
      name: 'TEST-001',
      elementIds: ['e1', 'e2'],
      modelId: 'm1',
      domain: DomainType.Pipe
    });
    
    facade.createAssemblySuccess$.subscribe(() => {
      done();
    });
  });
});
```

## Performance Considerations

1. **Large Selections** - RunBuilder can handle 1000+ elements efficiently
2. **Geometry Calculations** - Cached in ViewerIntegrationService
3. **State Updates** - Immutable updates via NgRx for optimal change detection
4. **Viewer API Calls** - Batched where possible

## Future Enhancements

### Phase 2 - Markup & Dimensions
- Port `MarkupAssemblyBuilder` from C2F
- Add dimension lines in 3D viewer
- Piece numbering display
- Elevation markers
- QA/QC annotations

### Phase 3 - Data Persistence
- Connect to Corsa backend API
- Store assemblys as Trimble Connect property sets
- Sync with work packages
- Export to fabrication systems

### Phase 4 - Advanced Features
- Assembly splitting/merging
- Collision detection
- Weight/material calculations
- Drawing generation
- Bill of materials

## Troubleshooting

### Common Issues

**Selection not updating:**
- Verify `ViewerIntegrationService.setViewerInstance()` was called
- Check viewer event listeners are properly attached
- Look for errors in browser console

**Assemblies not displaying:**
- Ensure `AssemblyEffects` is registered in module providers
- Check state in Redux DevTools
- Verify `assemblyReducer` is added to store

**Geometry calculations incorrect:**
- Check unit system (imperial vs metric)
- Verify precision settings in `BaseMath`
- Review bounding box calculations

### Debug Mode

Enable verbose logging:

```typescript
// In environment.ts
export const environment = {
  production: false,
  debug: {
    assemblyCreation: true,
    viewerIntegration: true,
    runBuilder: true
  }
};
```

## Credits

This implementation adapts proven patterns from:
- **Connect2Fab** (Trimble) - Core assembly management concepts
- **Mike Warden** - NgRx Facade pattern
- **Corsa Team** - Viewer integration and UI patterns

## License

Copyright © Trimble Inc. All rights reserved.

