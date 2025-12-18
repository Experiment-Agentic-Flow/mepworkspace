# Implementation Plan: Add Typicals to Audit Trail Context Menu

## Overview

Extend the existing context menu functionality to support dynamic component injection, enabling domain-specific components (like a typical selector) to be added to shared context menu items at the audit trail configuration level.

## Background

### Current State

- **Typical-Dropdown Component** (`libs/hcui/typicals/feature/src/lib/typical-dropdown/`) - A standalone component that provides typical selection/creation functionality, currently embedded in grid toolbars via template projection
- **Context Menu Component** (`libs/shared/user-interface/mep-grid/src/lib/components/context-menu/`) - A shared UI component with generic type parameter for actions, supports basic menu items with text, actions, and separators
- **Audit Trail Grid** (`libs/hcui/takeoff/estimate/feature/src/lib/components/takeoff-audit-trail-grid/`) - Uses context menu with custom action types and configuration pattern

### Problem Statement

The typical-dropdown component is too tightly coupled to the grid toolbar implementation and cannot be reused in context menus. We need a generic mechanism to inject domain-specific components into the shared context menu while respecting Nx architectural boundaries (shared libraries cannot depend on hcui libraries).

## Architecture Constraints

### Nx Dependency Boundaries

| Library | Tags | Can Import From |
|---------|------|-----------------|
| `libs/shared/user-interface/mep-grid` | `scope:shared, type:ui` | Other shared libs only |
| `libs/hcui/typicals/feature` | `scope:hcui, type:feature` | shared libs, hcui ui/data-access/util |
| `libs/hcui/typicals/ui` (new) | `scope:hcui, type:ui` | shared libs, hcui util |

**Key Rule**: Shared libraries CANNOT import from hcui domain. The mechanism must be generic with hcui-specific components provided via configuration.

## Implementation Steps

### Step 1: Extract Typical Selection Logic into New Component

**Location**: `libs/hcui/typicals/feature/src/lib/typical-context-menu/`

**Objective**: Create a new standalone `TypicalContextMenuComponent` that extracts the reusable typical selection logic from the existing `typical-dropdown.component.ts`.

**Tasks**:
1. Use existing empty component files in the typicals feature library at `libs/hcui/typicals/feature/src/lib/typical-context-menu/`

2. Create `TypicalContextMenuComponent` with:
   - **Inputs**:
     - `itemIdsToAdd: string[]` - IDs of selected grid items to add to typical
     - `disableButton$?: Observable<boolean>` - Optional disable state
   - **Outputs**:
     - `typicalSelected: EventEmitter<{ typicalId: string, itemIds: string[] }>` - Emitted when user selects existing typical
     - `createNewTypical: EventEmitter<{ itemIds: string[] }>` - Emitted when user clicks "Create Typical"

3. Remove grid-specific dependencies:
   - Remove toolbar/grid template integration logic
   - Focus on pure typical selection UI
   - Use DevExtreme's dropdown or native Angular for UI

4. Implement state management:
   - Use `TypicalsFacade` to fetch existing typicals
   - Handle loading states and errors
   - Display typical list with selection handler

**Dependencies**:
```typescript
import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TypicalsFacade } from '@hcworkspace/hcui/typicals/data-access';
import { Observable } from 'rxjs';
```

### Step 2: Extend MepGridContextMenu Interface

**Location**: `libs/shared/user-interface/mep-grid/src/lib/components/context-menu/mep-grid-context-menu.component.ts`

**Objective**: Add optional properties to support dynamic component injection without breaking existing implementations.

**Changes**:
```typescript
export interface MepGridContextMenu<T> {
  id: string;
  text: string;
  action: T;
  items: MepGridContextMenu<T>[];
  disabled?: boolean;
  isSeparator?: boolean;
  
  // NEW: Dynamic component support
  customComponent?: Type<any>;
  customComponentInputs?: Record<string, any>;
  customComponentOutputs?: Record<string, (event: any) => void>;
}
```

**Rationale**:
- `customComponent`: Angular component class to dynamically instantiate
- `customComponentInputs`: Key-value pairs to set as component inputs
- `customComponentOutputs`: Event handlers for component outputs

**Backward Compatibility**: All new properties are optional, existing code continues to work.

### Step 3: Update Context Menu Component Template

**Location**: `libs/shared/user-interface/mep-grid/src/lib/components/context-menu/mep-grid-context-menu.component.html`

**Objective**: Detect and render custom components within menu items dynamically.

**Implementation Pattern**:
```html
@for (menuOption of menuOptions; track menuOption.id) {
  @if (!menuOption.isSeparator) {
    <div class="mep-grid-context-menu-item" 
         [class.disabled]="menuOption.disabled"
         (click)="onMenuItemClick(menuOption)">
      
      @if (menuOption.customComponent) {
        <!-- Dynamic component container -->
        <div #customComponentContainer></div>
      } @else {
        <!-- Standard text menu item -->
        {{ menuOption.text }}
      }
    </div>
  } @else {
    <div class="mep-grid-context-menu-separator"></div>
  }
}
```

**Component Logic** (`mep-grid-context-menu.component.ts`):
```typescript
export class MepGridContextMenuComponent<T> implements AfterViewInit, OnDestroy {
  @Input() menuOptions: MepGridContextMenu<T>[] = [];
  @Output() menuItemClicked = new EventEmitter<{ action: T }>();
  
  @ViewChildren('customComponentContainer', { read: ViewContainerRef })
  customComponentContainers!: QueryList<ViewContainerRef>;
  
  private componentRefs: ComponentRef<any>[] = [];
  private environmentInjector = inject(EnvironmentInjector);
  
  ngAfterViewInit(): void {
    this.loadCustomComponents();
  }
  
  private loadCustomComponents(): void {
    this.menuOptions.forEach((menuOption, index) => {
      if (menuOption.customComponent && this.customComponentContainers.get(index)) {
        const viewContainerRef = this.customComponentContainers.get(index)!;
        
        const componentRef = createComponent(menuOption.customComponent, {
          environmentInjector: this.environmentInjector,
        });
        
        // Set inputs
        if (menuOption.customComponentInputs) {
          Object.entries(menuOption.customComponentInputs).forEach(([key, value]) => {
            componentRef.setInput(key, value);
          });
        }
        
        // Subscribe to outputs
        if (menuOption.customComponentOutputs) {
          Object.entries(menuOption.customComponentOutputs).forEach(([key, handler]) => {
            const output = componentRef.instance[key];
            if (output?.subscribe) {
              output.pipe(takeUntilDestroyed()).subscribe(handler);
            }
          });
        }
        
        viewContainerRef.insert(componentRef.hostView);
        this.componentRefs.push(componentRef);
      }
    });
  }
  
  ngOnDestroy(): void {
    this.componentRefs.forEach(ref => ref.destroy());
  }
}
```

### Step 4: Add 'addToTypical' Action to Audit Trail Context Menu

**Location**: `libs/hcui/takeoff/estimate/feature/src/lib/components/takeoff-audit-trail-grid/configuration/takeoff-audit-trail-grid-context-menu-definition.ts`

**Objective**: Define new context menu item that uses the custom typical selection component.

**Changes**:

1. **Extend action type**:
```typescript
export type TakeoffContextMenuAction = 
  | MepGridContextMenuBaseAction 
  | 'replace' 
  | 'changeBreakdowns' 
  | 'duplicate'
  | 'addToTypical';  // NEW
```

2. **Add menu definition method**:
```typescript
import { TypicalContextMenuComponent } from '@hcworkspace/hcui/typicals/feature';

@Injectable()
export class TakeoffAuditTrailGridContextMenuDefinition {
  
  constructor(
    private toolbarHelper: TakeoffAuditTrailGridToolbarHelperService,
    private i18n: I18nService
  ) {}
  
  getContextMenuDefinition(selectedRows: EstimateLineItem[]): 
    MepGridContextMenu<TakeoffContextMenuAction>[] {
    return [
      this.edit(selectedRows),
      this.duplicate(selectedRows),
      this.replace(selectedRows),
      this.separator(),
      this.addToTypical(selectedRows),  // NEW
      this.changeBreakdowns(selectedRows),
      this.separator(),
      this.delete(selectedRows),
    ];
  }
  
  private addToTypical(selectedRows: EstimateLineItem[]): 
    MepGridContextMenu<TakeoffContextMenuAction> {
    const itemIds = selectedRows.map(row => row.id);
    
    return {
      id: 'add-to-typical',
      text: '', // Not used when customComponent is present
      action: 'addToTypical',
      items: [],
      disabled: !this.toolbarHelper.canAddToTypical(selectedRows),
      customComponent: TypicalContextMenuComponent,
      customComponentInputs: {
        itemIdsToAdd: itemIds,
      },
      customComponentOutputs: {
        typicalSelected: (event: { typicalId: string, itemIds: string[] }) => {
          // Handler will be set by grid component
        },
        createNewTypical: (event: { itemIds: string[] }) => {
          // Handler will be set by grid component
        },
      },
    };
  }
}
```

3. **Add validation to toolbar helper**:
```typescript
// In takeoff-audit-trail-grid-toolbar-helper.service.ts
public canAddToTypical(selectedRows: EstimateLineItem[]): boolean {
  return selectedRows.length > 0 && selectedRows.every(row => 
    // Add your business logic here
    row.isValid && !row.isReadOnly
  );
}
```

### Step 5: Wire Up Event Handling in Audit Trail Grid

**Location**: `libs/hcui/takeoff/estimate/feature/src/lib/components/takeoff-audit-trail-grid/takeoff-audit-trail-grid.component.ts`

**Objective**: Subscribe to custom component outputs and handle typical selection/creation events.

**Changes**:

1. **Update context menu preparation**:
```typescript
onContextMenuPreparing(e: ContextMenuPreparingEvent) {
  const selectedRows = this.getSelectedRows();
  
  if (this.contextMenuComponentRef) {
    this.contextMenuComponentRef.destroy();
  }

  runInInjectionContext(this.environmentInjector, () => {
    const componentRef = createComponent(
      MepGridContextMenuComponent<TakeoffContextMenuAction>, 
      { environmentInjector: this.environmentInjector }
    );

    const menuDefinition = this.contextMenuDefinition.getContextMenuDefinition(selectedRows);
    
    // Wire up custom component output handlers
    const typicalMenuItem = menuDefinition.find(m => m.action === 'addToTypical');
    if (typicalMenuItem?.customComponentOutputs) {
      typicalMenuItem.customComponentOutputs = {
        typicalSelected: (event) => this.handleTypicalSelected(event),
        createNewTypical: (event) => this.handleCreateNewTypical(event),
      };
    }
    
    componentRef.instance.menuOptions = menuDefinition;
    
    componentRef.instance.menuItemClicked
      .pipe(takeUntilDestroyed())
      .subscribe(({ action }) => this.handleContextMenuAction(action));

    componentRef.changeDetectorRef.detectChanges();
    
    e.items = [{ template: () => componentRef.location.nativeElement }];
    
    this.contextMenuComponentRef = componentRef;
  });
}
```

2. **Add event handlers**:
```typescript
private handleTypicalSelected(event: { typicalId: string, itemIds: string[] }): void {
  // Add selected items to existing typical
  this.typicalsFacade.addItemsToTypical(event.typicalId, event.itemIds);
  
  // Show success notification
  this.notificationService.success(
    this.i18n.translate('takeoff.typicals.itemsAddedSuccess')
  );
  
  // Close context menu
  this.closeContextMenu();
}

private handleCreateNewTypical(event: { itemIds: string[] }): void {
  // Open typical creation dialog/flow
  this.typicalsFacade.openCreateTypicalDialog(event.itemIds);
  
  // Close context menu
  this.closeContextMenu();
}

private closeContextMenu(): void {
  // DevExtreme grid API to close context menu
  this.gridInstance?.instance.closeEditCell();
}
```

3. **Update handleContextMenuAction**:
```typescript
private handleContextMenuAction(action: TakeoffContextMenuAction): void {
  switch (action) {
    case 'edit':
      this.handleEdit();
      break;
    case 'duplicate':
      this.handleDuplicate();
      break;
    case 'replace':
      this.handleReplace();
      break;
    case 'changeBreakdowns':
      this.handleChangeBreakdowns();
      break;
    case 'delete':
      this.handleDelete();
      break;
    case 'addToTypical':
      // Handled by custom component outputs
      break;
    default:
      console.warn('Unknown context menu action:', action);
  }
}
```

## Testing Strategy

### Unit Tests

1. **TypicalContextMenuComponent** (`typical-context-menu.component.spec.ts`):
   - Verify component renders typical list from facade
   - Test `typicalSelected` event emission with correct payload
   - Test `createNewTypical` event emission
   - Test disabled state handling
   - Mock `TypicalsFacade` for isolation

2. **MepGridContextMenuComponent** (update existing tests):
   - Test rendering of custom components
   - Verify ComponentRef lifecycle management
   - Test input/output binding to custom components
   - Ensure backward compatibility with non-custom menu items

3. **TakeoffAuditTrailGridContextMenuDefinition** (update existing tests):
   - Test `addToTypical` menu item creation
   - Verify disabled state based on selection
   - Test custom component configuration

### Integration Tests

1. **Audit Trail Grid with Typicals Context Menu**:
   - E2E test: Right-click → Add to Typical → Select typical → Verify items added
   - E2E test: Right-click → Add to Typical → Create New → Verify dialog opens
   - Test with various selection states (single, multiple, disabled items)

## Further Considerations

### 1. Component Communication Pattern

**Question**: Should custom components emit events through the context menu's `menuItemClicked` output, or should the grid subscribe directly to the ComponentRef outputs?

**Recommendation**: **Direct subscription** for complex interactions (like typicals with multiple outputs), standardized event wrapper for simpler cases.

**Rationale**:
- Direct subscription provides type-safe event handling
- Allows custom components to have multiple outputs with different payloads
- Maintains separation of concerns (context menu doesn't need to know about every custom component's contract)

### 2. Library Structure

**Question**: Should we create `libs/hcui/typicals/ui/` library (type:ui) for the new `TypicalContextMenuComponent`, or place it in existing typicals structure?

**Recommendation**: **Place in existing typicals feature library** for better organization.

**Rationale**:
- Component is specific to typicals feature and doesn't need separate library
- Reduces unnecessary library proliferation
- Simplifies dependency management
- Component is already standalone and can be imported where needed

### 3. Input/Output Contract

**Question**: Should we define an explicit interface for custom components (e.g., `ContextMenuCustomComponent<TInput, TOutput>`) to ensure consistent integration pattern for future custom components?

**Recommendation**: **Define optional interface** for documentation but don't enforce it.

**Proposed Interface**:
```typescript
export interface ContextMenuCustomComponent {
  // Marker interface for documentation
  // Components can implement this to indicate they're designed for context menu use
}
```

**Rationale**:
- Angular's `Type<any>` already provides flexibility
- Strict interface would limit component design
- Documentation and conventions are sufficient for internal use
- Future components may have different contracts

### 4. Performance Considerations

**Concerns**:
- Creating components dynamically on every context menu open
- Memory leaks if ComponentRefs not properly destroyed

**Mitigations**:
- Use `takeUntilDestroyed()` for automatic subscription cleanup
- Destroy ComponentRefs in `ngOnDestroy` and when menu closes
- Consider component pooling if performance issues arise
- Lazy load typical data only when menu item is rendered

### 5. Accessibility

**Requirements**:
- Custom components must be keyboard accessible
- Focus management when menu opens/closes
- ARIA labels for screen readers

**Implementation**:
- Ensure `TypicalContextMenuComponent` handles keyboard events
- Add `role="menuitem"` to custom component container
- Test with screen readers

### 6. Error Handling

**Scenarios**:
- Custom component fails to load
- Typical facade returns error
- Invalid input data

**Handling**:
```typescript
try {
  const componentRef = createComponent(menuOption.customComponent, {
    environmentInjector: this.environmentInjector,
  });
  // ... rest of logic
} catch (error) {
  console.error('Failed to load custom context menu component:', error);
  // Fall back to standard menu item rendering
  this.renderFallbackMenuItem(menuOption);
}
```

### 7. Future Enhancements

1. **Component Registry Pattern**: If many features need custom context menu components, consider a registry service to manage component mappings
2. **Submenu Support**: Extend to support custom components in submenus (currently modeled but not implemented)
3. **Template Alternative**: Provide `TemplateRef` support as lighter-weight alternative to full components
4. **Animation**: Add smooth transitions when custom components load
5. **Caching**: Cache typical list to avoid refetching on every menu open

## Migration Path

### Phase 1: Foundation (This Implementation)
- Create `TypicalContextMenuComponent` in typicals feature library
- Extend `MepGridContextMenu` interface
- Update context menu component template and logic
- Add typical menu item to audit trail grid

### Phase 2: Rollout
- Add typicals context menu to other hcui grids as needed
- Gather user feedback on UX
- Performance monitoring and optimization

### Phase 3: Generalization
- Document pattern for other teams
- Consider extracting as reusable pattern for other custom menu items
- Add to component library documentation

## Success Criteria

- [ ] Users can right-click on audit trail grid rows and see "Add to Typical" option
- [ ] Selecting existing typical adds items successfully
- [ ] "Create Typical" button opens creation dialog with pre-selected items
- [ ] Menu item is disabled when selection is invalid
- [ ] No Nx dependency violations
- [ ] All unit and integration tests pass
- [ ] No memory leaks or performance degradation
- [ ] Accessible via keyboard and screen readers

## Timeline Estimate

| Phase | Tasks | Estimated Effort |
|-------|-------|-----------------|
| Step 1 | Create TypicalContextMenuComponent | 4-6 hours |
| Step 2 | Extend MepGridContextMenu interface | 1-2 hours |
| Step 3 | Update context menu template & logic | 4-6 hours |
| Step 4 | Add audit trail menu definition | 2-3 hours |
| Step 5 | Wire up event handling | 3-4 hours |
| Testing | Unit & integration tests | 6-8 hours |
| Documentation | Update docs, add comments | 2-3 hours |
| **Total** | | **22-32 hours** |

## References

- [Angular Dynamic Component Creation](https://angular.io/guide/dynamic-component-loader)
- [Nx Dependency Constraints](https://nx.dev/core-features/enforce-module-boundaries)
- [DevExtreme Context Menu](https://js.devexpress.com/Documentation/ApiReference/UI_Components/dxContextMenu/)
- Workspace conventions: `.github/instructions/nx.instructions.md`
- Security guidelines: `.github/instructions/security.instructions.md`
