# BOM Feature Implementation Checklist

## Quick Reference for Re-implementing the BOM Feature

### Step 1: Create Domain Library ✓

```bash
npx nx g @nx/angular:library fabui-bom-domain --directory=libs/fabui-design/bom/domain --standalone=false
```

**Files to create:**

- [ ] `libs/fabui-design/bom/domain/src/lib/enums/bom-status.enum.ts`
- [ ] `libs/fabui-design/bom/domain/src/lib/enums/change-type.enum.ts`
- [ ] `libs/fabui-design/bom/domain/src/lib/enums/index.ts`
- [ ] `libs/fabui-design/bom/domain/src/lib/interfaces/bom-item.interface.ts`
- [ ] `libs/fabui-design/bom/domain/src/lib/interfaces/bom-filter.interface.ts`
- [ ] `libs/fabui-design/bom/domain/src/lib/interfaces/bom-change.interface.ts`
- [ ] `libs/fabui-design/bom/domain/src/lib/interfaces/index.ts`
- [ ] `libs/fabui-design/bom/domain/src/index.ts` (update exports)

---

### Step 2: Create Data-Access Library ✓

```bash
npx nx g @nx/angular:library fabui-bom-data-access --directory=libs/fabui-design/bom/data-access --standalone=false
```

**Files to create:**

- [ ] `libs/fabui-design/bom/data-access/src/lib/+state/bom.actions.ts`
- [ ] `libs/fabui-design/bom/data-access/src/lib/+state/bom.reducer.ts` (include `BOM_FEATURE_KEY`)
- [ ] `libs/fabui-design/bom/data-access/src/lib/+state/bom.selectors.ts`
- [ ] `libs/fabui-design/bom/data-access/src/lib/+state/bom.effects.ts`
- [ ] `libs/fabui-design/bom/data-access/src/lib/+state/bom.facade.ts`
- [ ] `libs/fabui-design/bom/data-access/src/lib/services/bom.service.ts` (mock service)
- [ ] `libs/fabui-design/bom/data-access/src/index.ts` (update exports)

---

### Step 3: Create Feature Library ✓

```bash
npx nx g @nx/angular:library fabui-bom-feature --directory=libs/fabui-design/bom/feature --standalone=false
```

**Files to create:**

- [ ] `libs/fabui-design/bom/feature/src/lib/components/bom-panel/bom-panel.component.ts`
- [ ] `libs/fabui-design/bom/feature/src/lib/components/bom-panel/bom-panel.component.html`
- [ ] `libs/fabui-design/bom/feature/src/lib/components/bom-panel/bom-panel.component.scss`
- [ ] `libs/fabui-design/bom/feature/src/index.ts` (update exports)

**Key Component Features:**

- [ ] Import `CUSTOM_ELEMENTS_SCHEMA`
- [ ] Add `@Output() panelStateChange` event emitter
- [ ] Create signals for panel state (open, minimized, width)
- [ ] Inject `BomFacade`
- [ ] Add `effect()` to emit panel state changes
- [ ] Implement resize functionality with `@HostListener`
- [ ] Implement table selection logic
- [ ] Add search and filter logic
- [ ] Add console.log statements for debugging

---

### Step 4: Register in App Module ✓

**File to modify:**

- [ ] `apps/fabui-design/src/app/app.module.ts`

**Changes:**

```typescript
// Add imports
import {
  BOM_FEATURE_KEY,
  bomReducer,
  initialState as initialBomState,
  BomEffects
} from '@fabui/bom/data-access';

// Add to imports array
StoreModule.forFeature(BOM_FEATURE_KEY, bomReducer, {
  initialState: initialBomState
}),

// Add to EffectsModule.forRoot
EffectsModule.forRoot([
  // ... other effects
  BomEffects
]),
```

---

### Step 5: Integrate with 3D Viewer ✓

**Files to modify:**

- [ ] `libs/fabui-design/sandbox/feature/src/lib/components/viewer-3d/viewer-3d.component.ts`
- [ ] `libs/fabui-design/sandbox/feature/src/lib/components/viewer-3d/viewer-3d.component.html`
- [ ] `libs/fabui-design/sandbox/feature/src/lib/components/viewer-3d/viewer-3d.component.scss`

**TypeScript changes:**

```typescript
// Add import
import { BomPanelComponent } from '@fabui/bom/feature';

// Add to imports array
imports: [CommonModule, ModelPanelComponent, BomPanelComponent],

// Add signal
bomPanelWidth = signal<number>(0);

// Add method
onBomPanelStateChange(state: { isOpen: boolean; width: number }): void {
  const newWidth = state.isOpen ? state.width : 0;
  console.log(`🔧 Viewer: BOM panel state changed`, state);
  this.bomPanelWidth.set(newWidth);
}
```

**HTML changes:**

```html
<!-- Wrap in layout wrapper -->
<div class="viewer-layout-wrapper">
  <!-- Add width binding to container -->
  <div class="viewer-page-container" [style.width]="'calc(100% - ' + bomPanelWidth() + 'px)'">
    <!-- existing viewer content -->
  </div>

  <!-- Add BOM panel with event binding -->
  <fabui-bom-panel (panelStateChange)="onBomPanelStateChange($event)" />
</div>
```

**SCSS changes:**

```scss
// Add wrapper
.viewer-layout-wrapper {
  display: flex;
  width: 100%;
  height: 100%;
  position: relative;
}

// Update container
.viewer-page-container {
  // ... existing styles
  transition: width 0.3s ease-in-out;
}
```

---

### Step 6: Build and Test ✓

**Commands:**

```bash
# Build
npx nx build fabui --skip-nx-cache

# Serve
npx nx serve fabui
```

**Verification checklist:**

- [ ] Build completes without errors
- [ ] BOM panel appears on right side below header
- [ ] Panel can be resized by dragging handle
- [ ] 3D viewer resizes when panel opens/closes
- [ ] Search filters items correctly
- [ ] Filter panel shows/hides
- [ ] Multi-select works with checkboxes
- [ ] Create work package button appears when items selected
- [ ] Export button appears when items selected
- [ ] Panel can be minimized and restored
- [ ] Panel can be closed and reopened
- [ ] Panel width persists after page refresh
- [ ] Console shows debug logs for state changes
- [ ] Responsive layout works on mobile/tablet

**Expected Console Output:**

```
🔄 BOM Panel: emitting state change { isOpen: true, width: 500 }
🔄 BOM Panel: emitting initial state { isOpen: true, width: 500 }
🔧 Viewer: BOM panel state changed { isOpen: true, width: 500 }
🔧 Viewer: Setting bomPanelWidth to 500px
🔧 Viewer: bomPanelWidth is now 500px
```

---

## Common Issues and Fixes

### Issue: Build Error - "Cannot find name 'BOM_FEATURE_KEY'"

**Fix:** Add `export const BOM_FEATURE_KEY = 'bom';` to `bom.reducer.ts`

### Issue: Build Error - "No exported member 'initialBomState'"

**Fix:** Import as `initialState as initialBomState` in `app.module.ts`

### Issue: Build Error - "Cannot find name 'BomDataAccessFacade'"

**Fix:** The facade is named `BomFacade`, not `BomDataAccessFacade`

### Issue: Panel appears behind header

**Fix:** Ensure panel has:

- `z-index: 900`
- `top: var(--header-height, 60px)`
- `height: calc(100vh - var(--header-height, 60px))`

### Issue: Viewer not resizing

**Fix:** Verify:

- `(panelStateChange)` event binding in viewer HTML
- `bomPanelWidth` signal in viewer component
- `effect()` in BOM panel constructor
- `.viewer-layout-wrapper` wraps both viewer and panel

### Issue: Modus component binding errors

**Fix:** Add `schemas: [CUSTOM_ELEMENTS_SCHEMA]` to component

---

## File Count Summary

- **Domain:** 8 files
- **Data-Access:** 8 files
- **Feature:** 4 files
- **Integration:** 3 files modified
- **Total:** 20 files created + 3 modified

---

## Time Estimate by Step

1. Domain library: 30 min
2. Data-access library: 2 hours
3. Feature component: 4 hours
4. App module registration: 15 min
5. Viewer integration: 1 hour
6. Testing: 30 min

**Total: ~8.5 hours**

---

## Key Code Snippets to Remember

### Panel State Emission (in BomPanelComponent constructor)

```typescript
effect(() => {
  const isOpen = this.isPanelOpen() && !this.isMinimized();
  const width = isOpen ? this.panelWidth() : 0;
  console.log('🔄 BOM Panel: emitting state change', { isOpen, width });
  this.panelStateChange.emit({ isOpen, width });
});
```

### Viewer Width Binding (in viewer-3d.component.html)

```html
[style.width]="'calc(100% - ' + bomPanelWidth() + 'px)'"
```

### Panel Positioning (in bom-panel.component.scss)

```scss
position: fixed;
top: var(--header-height, 60px);
right: 0;
height: calc(100vh - var(--header-height, 60px));
z-index: 900;
```

---

## Remove Debug Logs Before Production

Search for and remove all `console.log` statements:

- `🔄 BOM Panel:` logs in `bom-panel.component.ts`
- `🔧 Viewer:` logs in `viewer-3d.component.ts`

---

## Documentation Location

Full implementation details: `docs/BOM_FEATURE_IMPLEMENTATION_GUIDE.md`
