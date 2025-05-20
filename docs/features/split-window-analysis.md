# Split Window and Detached Window Features Analysis

## Overview

The application implements three distinct features that are currently coupled:
1. Separate Window View (Split Window Mode)
2. Detached Drawing Window
3. Detached Graphical Takeoff

## Feature Descriptions

### 1. Separate Window View (Split Window Mode)

This feature controls the UI layout within the main window, allowing for a split view of different panels.

#### Key Components:
- **Split View Service**: Manages the split view state
- **Feature Flag**: Controls feature availability (`MD_Split_Audit`)
- **UI Components**: Renders the split view layout
- **State Management**: Handles split view state changes

#### Implementation:
```typescript
// Split View Service
@Injectable()
export class SplitViewService {
  private splitViewEnabled$ = new BehaviorSubject<boolean>(false);
  
  enableSplitView() {
    this.splitViewEnabled$.next(true);
  }
  
  disableSplitView() {
    this.splitViewEnabled$.next(false);
  }
  
  isSplitViewEnabled$ = this.splitViewEnabled$.asObservable();
}
```

### 2. Detached Drawing Window

This feature manages the separation of the drawing window from the main application window.

#### Key Components:
- **Split Window Facade**: Manages window state and communication
- **Window Actions**: Handles window detachment/attachment
- **Broadcast Service**: Manages communication between windows
- **Window Components**: Renders the detached window

#### Implementation:
```typescript
// Split Window Facade
@Injectable()
export class SplitWindowDrawingFacade {
  isWindowDrawingDetached$ = this.store.select(windowDrawingQuery.getIsWindowDrawingDetached);
  
  setIsWindowDrawingDetached() {
    this.store.dispatch(SplitWindowActions.setIsWindowDrawingDetached());
  }
}
```

### 3. Detached Graphical Takeoff

This feature provides a standalone graphical takeoff interface in a detached window, with limited functionality compared to the main takeoff interface.

#### Key Components:
- **DetachedGraphicalTakeoffComponent**: Main container component
- **DetachedGraphicalTakeoffToolbarComponent**: Toolbar with limited functionality
- **CanvasComponent**: Drawing surface for takeoff
- **MultiWindowService**: Handles window communication

#### Implementation:
```typescript
@Component({
  selector: 'mep-drawing-viewer',
  templateUrl: './detached-graphical-takeoff.component.html'
})
export class DetachedGraphicalTakeoffComponent implements OnInit, OnDestroy {
  @ViewChild(CanvasComponent) canvasComponent: CanvasComponent;
  
  // Limited toolbar options
  readonly modeButtonsDataSource = [
    this.toolbarButtonsConfig.pointText,
    this.toolbarButtonsConfig.crosshair,
    this.toolbarButtonsConfig.polar,
  ];
  
  // Window communication
  (this.multiWindowService.onMessage() as Observable<DetachedMessage>)
    .pipe(distinctUntilChanged())
    .subscribe((detachedMessage) => {
      switch (detachedMessage.event) {
        case 'annotationsUpdated': {
          // Handle annotation updates
        }
      }
    });
}
```

## Current Cross-Dependencies

### 1. State Coupling
```typescript
// In estimate-takeoff.component.ts
this.splitWindowDrawingFacade.isWindowDrawingDetached$
  .pipe(
    distinctUntilChanged(),
    takeUntil(this.isDestroyed$)
  )
  .subscribe(isDetached => {
    this.separateWindowsModeSubject.next(isDetached);
  });
```

### 2. Component Coupling
```typescript
// In split-window-takeoff.component.ts
private separateWindowsMode = toSignal(new BehaviorSubject<boolean>(true).asObservable(), { initialValue: true });
private readonly shouldUseSplitView = computed(() => 
  this.separateWindowsMode() && this.isSplitAuditEnabled()
);
```

### 3. Window Communication Coupling
```typescript
// In detached-graphical-takeoff.component.ts
(this.multiWindowService.onMessage() as Observable<DetachedMessage>)
  .pipe(distinctUntilChanged())
  .subscribe((detachedMessage) => {
    // Handles communication between windows
  });
```

## Data Flow Diagram

```mermaid
graph TB
    subgraph "Separate Window View Feature"
        SV[Split View Service]
        SVF[Split View Feature Flag]
        SVC[Split View Components]
        SVU[Split View UI State]
        SVO[Split View Observables]
        
        SVF -->|enables/disables| SV
        SV -->|updates| SVU
        SVU -->|renders| SVC
        SV -->|emits| SVO
    end

    subgraph "Detached Window Feature"
        SWF[Split Window Facade]
        SWA[Split Window Actions]
        SWR[Split Window Reducer]
        SWC[Split Window Components]
        SWB[Split Window Broadcast]
        SWO[Window State Observables]
        
        SWF -->|dispatches| SWA
        SWA -->|updates| SWR
        SWR -->|notifies| SWF
        SWF -->|broadcasts| SWB
        SWB -->|updates| SWC
        SWF -->|emits| SWO
    end

    subgraph "Detached Graphical Takeoff"
        DGT[Detached Takeoff Component]
        DGTB[Detached Takeoff Toolbar]
        DGC[Detached Canvas]
        DGW[Window Communication]
        
        DGT -->|renders| DGTB
        DGT -->|renders| DGC
        DGT -->|listens to| DGW
        DGW -->|updates| DGT
    end

    subgraph "Cross-Dependencies"
        CD1[Estimate Takeoff Component]
        CD2[Split Window Takeoff Component]
        CD3[Adaptive Takeoff Container]
        
        CD1 -->|subscribes to| SVO
        CD1 -->|subscribes to| SWO
        CD2 -->|subscribes to| SVO
        CD2 -->|subscribes to| SWO
        CD3 -->|subscribes to| SVO
    end

    subgraph "Problematic Data Flow"
        PDF1[Window State → Split View]
        PDF2[Split View → Window State]
        PDF3[Window Communication → Takeoff State]
        
        SWO -->|influences| PDF1
        PDF1 -->|updates| SVU
        SVO -->|influences| PDF2
        PDF2 -->|updates| SWR
        DGW -->|influences| PDF3
        PDF3 -->|updates| DGT
    end
```

## Recommendations

### 1. Separate State Management
- Create independent state management for each feature
- Remove cross-dependencies in state updates
- Use feature flags independently

### 2. Decouple Components
- Create separate components for each feature
- Use composition instead of inheritance
- Implement clear interfaces between features

### 3. Independent UI Updates
- Handle UI updates separately for each feature
- Use separate observables for state changes
- Implement clear boundaries between features

### 4. Communication Patterns
- Use event bus for cross-feature communication
- Implement clear contracts between features
- Use dependency injection for feature services

### 5. Window Management
- Separate window state from view state
- Use dedicated window management service
- Implement clear window communication protocol

## Next Steps

1. Create detailed separation plan
2. Implement state management separation
3. Update components to remove coupling
4. Add tests for independent features
5. Document new architecture
6. Implement window communication protocol

## Questions to Consider

1. Should the features be completely independent?
2. What level of communication is needed between features?
3. How should feature flags be managed?
4. What is the impact on existing functionality?
5. How to handle the transition period?
6. How to manage window state across features? 