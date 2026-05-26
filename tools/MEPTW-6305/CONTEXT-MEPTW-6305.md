# Technical Context — MEPTW-6305

## Metadata

| Field | Value |
|---|---|
| Issue Key | MEPTW-6305 |
| Issue Type | Story |
| Summary | Add Auto-Open toggle to the graphical takeoff calculator |
| **Backend services required** | **No** |

---

## Issue Type Detection

**Story** — Standard Technical Context with implementation plan. No backend services are involved; this is a pure UI feature affecting panel toggle behavior in the ecui graphical takeoff workflow.

---

## Backend Services Required: No

**Checklist results**: All items are "No".
- Feature reads data from API endpoints? **No** — Auto-Open is a UI toggle stored via `UserSettingsApi.linkedSetting`.
- Feature writes/updates/deletes data via API? **No** — User settings are handled by the existing `UserSettingsApi` abstraction.
- Feature modifies existing DTOs or interfaces? **No**
- Feature adds new data models or entity types? **No**
- Feature changes API request/response structures? **No**
- Feature modifies authentication headers/scopes? **No**
- Feature integrates with new backend service? **No**
- Feature requires database schema changes? **No**

---

## Codebase & Architecture Analysis

### Impacted Projects (Nx)

| Project | Path | Type | Change |
|---|---|---|---|
| `shared-estimating-annotations-feature` | `libs/shared/estimating/annotations/feature/` | shared lib | Hide Auto-Open toggle, disable auto-open behavior |
| `ecui-graphical-takeoff-feature` | `libs/ecui/graphical-takeoff/feature/` | ecui lib | Add Auto-Open toggle to takeoff calculator panel, wire annotation selection to panel visibility |

### Dependency Boundaries

- `shared/estimating/annotations/feature` is a **shared** library consumed by hcui, ecui, and livecount. Changes here must remain domain-agnostic (FR7).
- `ecui/graphical-takeoff/feature` is **ecui-specific**. The new auto-open logic belongs here, not in shared code.
- The `UserSettingsApi` (`libs/shared/platform/user-settings/api/`) provides `linkedSetting()` — a writable signal that auto-syncs with user settings. Already used by `annotation-properties` for its auto-open toggle. Will be reused for the new takeoff calculator auto-open.
- The `AnnotationsFacade` (`libs/shared/estimating/annotations/data-access/`) provides `selectedAnnotationGroup$` — the NgRx selector observable that emits when annotation selection changes. Already used by `annotation-properties` for auto-open logic. Will be consumed by the ecui-graphical-takeoff component.

---

## Impacted Components

### 1. `AnnotationPropertiesComponent` — Hide Auto-Open toggle, disable auto-open behavior

**File**: `libs/shared/estimating/annotations/feature/src/lib/components/annotation-properties/annotation-properties.component.ts`

#### Change A: Add `@Input() showAutoOpen` flag (Lines ~53-54)

**Before** (Lines ~53-56):
```typescript
export class AnnotationPropertiesComponent implements OnDestroy {
  @Input() showBusy = false;
  @Input() showPointText = false;
  @Input() showAddersElevation = false;
```

**After**:
```typescript
export class AnnotationPropertiesComponent implements OnDestroy {
  @Input() showAutoOpen = true;
  @Input() showBusy = false;
  @Input() showPointText = false;
  @Input() showAddersElevation = false;
```

#### Change B: Gate the auto-open effect with `showAutoOpen` (Lines ~144-148)

**Before** (Lines ~144-148):
```typescript
    effect(() => {
      const groupSupported = this.selectedAnnotationGroupSupported();
      if (this.autoOpenEnabled() && this.rightCanvasPanelTemplate && this.rightCanvasPanelHeaderTemplate) {
        this.setAnnotationDetailsRightCanvasPanel(groupSupported);
      }
    });
```

**After**:
```typescript
    effect(() => {
      const groupSupported = this.selectedAnnotationGroupSupported();
      if (this.showAutoOpen && this.autoOpenEnabled() && this.rightCanvasPanelTemplate && this.rightCanvasPanelHeaderTemplate) {
        this.setAnnotationDetailsRightCanvasPanel(groupSupported);
      }
    });
```

### 2. `annotation-properties.component.html` — Conditionally hide the toggle

**File**: `libs/shared/estimating/annotations/feature/src/lib/components/annotation-properties/annotation-properties.component.html`

#### Change: Wrap the auto-open toggle in `@if (showAutoOpen)` (Lines ~2-9)

**Before** (Lines ~2-9):
```html
  <ng-template #rightCanvasPanelHeaderTemplate>
    <mep-toggle-button
      id="autoOpenAnnotationDetailsToggle"
      [labelValue]="t('autoOpen')"
      [value]="autoOpenEnabled()"
      (valueChanged)="setAutoOpen($event)"
    ></mep-toggle-button>
  </ng-template>
```

**After**:
```html
  <ng-template #rightCanvasPanelHeaderTemplate>
    @if (showAutoOpen) {
      <mep-toggle-button
        id="autoOpenAnnotationDetailsToggle"
        [labelValue]="t('autoOpen')"
        [value]="autoOpenEnabled()"
        (valueChanged)="setAutoOpen($event)"
      ></mep-toggle-button>
    }
  </ng-template>
```

### 3. `main-graphical-takeoff.component.html` — Pass `showAutoOpen` from ecui config

**File**: `libs/shared/estimating/graphical-takeoff-main/feature/src/lib/containers/main-graphical-takeoff/main-graphical-takeoff.component.html` (Lines ~118-123)

This is where `<mep-annotation-properties>` is rendered. The `showAutoOpen` flag needs to come from a config signal provided by the app.

#### Approach Option A (Preferred — config-driven):

Add a `showAutoOpenAnnotationDetails` feature flag to the `SharedGraphicalTakeoffConfig` so ecui can set it to `false`. This keeps shared code domain-agnostic.

**File**: `libs/shared/estimating/graphical-takeoff/api/src/lib/shared-graphical-takeoff.config.ts`

Check what's already in this config:

**File**: `libs/shared/estimating/graphical-takeoff-main/feature/src/lib/containers/main-graphical-takeoff/main-graphical-takeoff.component.html` (Lines ~118-123)

**Before**:
```html
    <mep-annotation-properties
      [showAddersElevation]="selectedAddersElevation()?.length > 0 && enableAddersElevation()"
      [showPointText]="showPointText$ | async"
      [isIsometric]="isIsometric"
    />
```

**After**:
```html
    <mep-annotation-properties
      [showAutoOpen]="showAutoOpenAnnotationDetails()"
      [showAddersElevation]="selectedAddersElevation()?.length > 0 && enableAddersElevation()"
      [showPointText]="showPointText$ | async"
      [isIsometric]="isIsometric"
    />
```

### 4. `SharedGraphicalTakeoffConfig` — Add `showAutoOpenAnnotationDetails` feature signal

**File**: `libs/shared/estimating/graphical-takeoff/api/src/lib/shared-graphical-takeoff.config.ts`

Need to read this file to understand the existing config shape. Based on how `feature_areaTool` and `feature_multiPage` are defined, add:

```typescript
/** Whether the annotation-details panel should show its Auto-Open toggle. Defaults to true for backwards compatibility. */
showAutoOpenAnnotationDetails?: Signal<boolean>;
```

### 5. `provideEcuiSharedGraphicalTakeoffConfig` — Set `showAutoOpenAnnotationDetails` to `false`

**File**: `libs/ecui/graphical-takeoff/feature/src/lib/application-services/shared-graphical-takeoff-config-provider.ts`

**Before** (Lines ~9-31):
```typescript
export function provideEcuiSharedGraphicalTakeoffConfig() : Provider {
  return provideSharedGraphicalTakeoffConfig(() => {
    const toggler = inject(GraphicalTakeoffCalculatorToggler);
    const translationService = inject(TranslocoService);

    return {
      feature_areaTool: signal(true),
      feature_multiPage: signal(true),
      customWorkflowToolbarButtons: signal([
        // ...
      ]),
    }
  });
}
```

**After**:
```typescript
export function provideEcuiSharedGraphicalTakeoffConfig() : Provider {
  return provideSharedGraphicalTakeoffConfig(() => {
    const toggler = inject(GraphicalTakeoffCalculatorToggler);
    const translationService = inject(TranslocoService);

    return {
      feature_areaTool: signal(true),
      feature_multiPage: signal(true),
      showAutoOpenAnnotationDetails: signal(false),
      customWorkflowToolbarButtons: signal([
        // ...
      ]),
    }
  });
}
```

### 6. `GraphicalTakeoffCalculatorToggler` — Add auto-open support with annotation selection

**File**: `libs/ecui/graphical-takeoff/feature/src/lib/application-services/graphical-takeoff-calculator-toggler.ts`

**Before** (full file):
```typescript
import { Injectable, Signal, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class GraphicalTakeoffCalculatorToggler {
  static readonly ecuiTakeoffCalculatorButtonId = 'ecuiTakeoffCalculator';

  private isPanelActive = signal<boolean>(false);

  public isTakeoffCalculatorPanelOpen : Signal<boolean> = this.isPanelActive.asReadonly();

  public toggleTakeoffCalculatorPanel() {
    this.isPanelActive.update(currentValue => !currentValue);
  }

  public closeTakeoffCalculatorPanel() {
    this.isPanelActive.set(false);
  }
}
```

**After**:
```typescript
import { Injectable, Signal, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class GraphicalTakeoffCalculatorToggler {
  static readonly ecuiTakeoffCalculatorButtonId = 'ecuiTakeoffCalculator';
  static readonly autoOpenSettingsKey = 'autoOpenTakeoffCalculator';

  private isPanelActive = signal<boolean>(false);

  public isTakeoffCalculatorPanelOpen: Signal<boolean> = this.isPanelActive.asReadonly();

  public toggleTakeoffCalculatorPanel() {
    this.isPanelActive.update(currentValue => !currentValue);
  }

  public openTakeoffCalculatorPanel() {
    this.isPanelActive.set(true);
  }

  public closeTakeoffCalculatorPanel() {
    this.isPanelActive.set(false);
  }
}
```

### 7. `EcuiGraphicalTakeoffComponent` — Wire Auto-Open logic

**File**: `libs/ecui/graphical-takeoff/feature/src/lib/containers/graphical-takeoff/ecui-graphical-takeoff.component.ts`

#### Change A: Inject `UserSettingsApi` and `AnnotationsFacade`, add auto-open signal and effect

**Before** (Lines ~43-48):
```typescript
  private readonly multiWindowManager: MultiWindowManager = inject(MultiWindowManager);
  private readonly toggler = inject(GraphicalTakeoffCalculatorToggler);

  customPanelTitle: WritableSignal<string> = signal('canvasSidePanel.itemCalculator');
```

**After**:
```typescript
  private readonly multiWindowManager: MultiWindowManager = inject(MultiWindowManager);
  private readonly toggler = inject(GraphicalTakeoffCalculatorToggler);
  private readonly userSettingsApi = inject(UserSettingsApi);
  private readonly annotationsFacade = inject(AnnotationsFacade);

  readonly autoOpenEnabled = this.userSettingsApi.linkedSetting(
    GraphicalTakeoffCalculatorToggler.autoOpenSettingsKey, false
  );

  private readonly selectedAnnotationGroup = toSignal(this.annotationsFacade.selectedAnnotationGroup$);

  customPanelTitle: WritableSignal<string> = signal('canvasSidePanel.itemCalculator');
```

#### Change B: Add annotation selection auto-open effect in constructor (after existing effect)

**After** the existing `effect(() => { ... })` at Lines ~97-110, add:

```typescript
    // Auto-open: react to annotation selection changes
    effect(() => {
      if (!this.autoOpenEnabled()) {
        return;
      }
      const group = this.selectedAnnotationGroup();
      const hasSelection = !!group?.annotations?.length;
      if (hasSelection) {
        this.toggler.openTakeoffCalculatorPanel();
      } else {
        this.toggler.closeTakeoffCalculatorPanel();
      }
    });
```

#### Change C: Add `setAutoOpen` method

```typescript
  setAutoOpen(e: { value?: boolean }) {
    this.autoOpenEnabled.set(e.value);
  }
```

#### Change D: Add imports

```typescript
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { toSignal } from '@angular/core/rxjs-interop';
```

### 8. `ecui-graphical-takeoff.component.html` — Add Auto-Open toggle to header template

**File**: `libs/ecui/graphical-takeoff/feature/src/lib/containers/graphical-takeoff/ecui-graphical-takeoff.component.html`

**Before** (Lines ~28-29):
```html
<ng-template #rightCanvasPanelHeaderTemplate>
</ng-template>
```

**After**:
```html
<ng-template #rightCanvasPanelHeaderTemplate>
  <mep-toggle-button
    id="autoOpenTakeoffCalculatorToggle"
    [labelValue]="'canvasSidePanel.autoOpen' | transloco"
    [value]="autoOpenEnabled()"
    (valueChanged)="setAutoOpen($event)"
  ></mep-toggle-button>
</ng-template>
```

### 9. `ecui-graphical-takeoff-feature.module.ts` — Add toggle button module import

**File**: `libs/ecui/graphical-takeoff/feature/src/lib/ecui-graphical-takeoff-feature.module.ts`

The `SharedUserInterfaceToggleButtonModule` is already imported transitively via `SharedAnnotationsFeatureModule`. However, since the `<mep-toggle-button>` is now used directly in `EcuiGraphicalTakeoffComponent`'s template (not through the annotation-properties template), it needs to be explicitly imported:

**Before** (imports array, Lines ~31-48):
```typescript
  imports: [CommonModule,
    RouterModule.forChild(graphicalTakeoffRoutes),
    SharedAnnotationsFeatureModule,
    // ...
  ],
```

**After**:
```typescript
  imports: [CommonModule,
    RouterModule.forChild(graphicalTakeoffRoutes),
    SharedAnnotationsFeatureModule,
    SharedUserInterfaceToggleButtonModule,
    // ...
  ],
```

Add the import statement:
```typescript
import { SharedUserInterfaceToggleButtonModule } from '@hcworkspace/shared/user-interface/toggle-button';
```

### 10. Translation key — Add `canvasSidePanel.autoOpen`

A translation key `canvasSidePanel.autoOpen` needs to be added to the ecui translation files. Check the existing `canvasSidePanel.itemCalculator` key location and add `autoOpen` alongside it.

---

## Proposed Changes Summary

| # | File | Change Description |
|---|---|---|
| 1 | `libs/shared/estimating/annotations/feature/.../annotation-properties.component.ts` | Add `@Input() showAutoOpen = true`; gate auto-open effect on `showAutoOpen` |
| 2 | `libs/shared/estimating/annotations/feature/.../annotation-properties.component.html` | Wrap toggle in `@if (showAutoOpen)` |
| 3 | `libs/shared/estimating/graphical-takeoff/api/.../shared-graphical-takeoff.config.ts` | Add `showAutoOpenAnnotationDetails` to config |
| 4 | `libs/shared/estimating/graphical-takeoff-main/feature/.../main-graphical-takeoff.component.html` | Pass `[showAutoOpen]` from config |
| 5 | `libs/shared/estimating/graphical-takeoff-main/feature/.../main-graphical-takeoff.component.ts` | Expose `showAutoOpenAnnotationDetails` from config |
| 6 | `libs/ecui/graphical-takeoff/feature/.../shared-graphical-takeoff-config-provider.ts` | Set `showAutoOpenAnnotationDetails: signal(false)` |
| 7 | `libs/ecui/graphical-takeoff/feature/.../graphical-takeoff-calculator-toggler.ts` | Add `autoOpenSettingsKey`, `openTakeoffCalculatorPanel()` |
| 8 | `libs/ecui/graphical-takeoff/feature/.../ecui-graphical-takeoff.component.ts` | Inject `UserSettingsApi`, `AnnotationsFacade`; add auto-open toggle logic |
| 9 | `libs/ecui/graphical-takeoff/feature/.../ecui-graphical-takeoff.component.html` | Add `<mep-toggle-button>` in header template |
| 10 | `libs/ecui/graphical-takeoff/feature/.../ecui-graphical-takeoff-feature.module.ts` | Import `SharedUserInterfaceToggleButtonModule` |
| 11 | Translation files | Add `canvasSidePanel.autoOpen` key |

---

## API Changes and DTOs

No API changes or DTOs are needed. This is a UI-only feature that uses existing `UserSettingsApi.linkedSetting()` for persistence.

---

## Security Considerations

- **No new security concerns**: The feature uses existing Angular template binding (auto-escaping), existing `UserSettingsApi` for settings persistence, and no direct DOM manipulation.
- **RxJS subscriptions**: The auto-open effect uses Angular signals and `effect()` which are automatically cleaned up with component lifecycle. The `toSignal()` in the component also handles cleanup automatically.
- **No `bypassSecurityTrust*` usage**.
- **FR7 compliance**: Shared code remains domain-agnostic. The `showAutoOpen` input and config signal are generic flags with no knowledge of ecui or Estimation Construct.

---

## Implementation Plan

### Step 1: Extend `SharedGraphicalTakeoffConfig` with `showAutoOpenAnnotationDetails`

**File**: `libs/shared/estimating/graphical-takeoff/api/src/lib/shared-graphical-takeoff.config.ts`

Add an optional `showAutoOpenAnnotationDetails?: Signal<boolean>` property to the config interface. This allows apps to control whether the annotation-details Auto-Open toggle is visible.

### Step 2: Wire `showAutoOpenAnnotationDetails` through `MainGraphicalTakeoffComponent`

**Files**:
- `libs/shared/estimating/graphical-takeoff-main/feature/src/lib/containers/main-graphical-takeoff/main-graphical-takeoff.component.ts` — Expose the config signal, defaulting to `signal(true)` if not provided.
- `libs/shared/estimating/graphical-takeoff-main/feature/src/lib/containers/main-graphical-takeoff/main-graphical-takeoff.component.html` — Pass `[showAutoOpen]="showAutoOpenAnnotationDetails()"` to `<mep-annotation-properties>`.

### Step 3: Add `@Input() showAutoOpen` to `AnnotationPropertiesComponent`

**Files**:
- `libs/shared/estimating/annotations/feature/src/lib/components/annotation-properties/annotation-properties.component.ts` — Add `@Input() showAutoOpen = true` and gate the auto-open effect.
- `libs/shared/estimating/annotations/feature/src/lib/components/annotation-properties/annotation-properties.component.html` — Wrap the toggle button in `@if (showAutoOpen)`.
- `libs/shared/estimating/annotations/feature/src/lib/components/annotation-properties/annotation-properties.component.spec.ts` — Add tests for `showAutoOpen = false` scenario.

### Step 4: Set `showAutoOpenAnnotationDetails: signal(false)` in ecui config

**File**: `libs/ecui/graphical-takeoff/feature/src/lib/application-services/shared-graphical-takeoff-config-provider.ts`

This disables the annotation-details Auto-Open toggle and behavior in ecui.

### Step 5: Extend `GraphicalTakeoffCalculatorToggler`

**File**: `libs/ecui/graphical-takeoff/feature/src/lib/application-services/graphical-takeoff-calculator-toggler.ts`

Add:
- `static readonly autoOpenSettingsKey = 'autoOpenTakeoffCalculator'`
- `openTakeoffCalculatorPanel()` method

Update spec: `libs/ecui/graphical-takeoff/feature/src/lib/application-services/graphical-takeoff-calculator-toggler.spec.ts`

### Step 6: Wire Auto-Open in `EcuiGraphicalTakeoffComponent`

**Files**:
- `libs/ecui/graphical-takeoff/feature/src/lib/containers/graphical-takeoff/ecui-graphical-takeoff.component.ts` — Inject `UserSettingsApi` and `AnnotationsFacade`, add auto-open signal + effect, add `setAutoOpen()` method.
- `libs/ecui/graphical-takeoff/feature/src/lib/containers/graphical-takeoff/ecui-graphical-takeoff.component.html` — Add `<mep-toggle-button>` to `#rightCanvasPanelHeaderTemplate`.
- `libs/ecui/graphical-takeoff/feature/src/lib/containers/graphical-takeoff/ecui-graphical-takeoff.component.spec.ts` — Add tests for auto-open toggle behavior.

### Step 7: Import `SharedUserInterfaceToggleButtonModule` in ecui module

**File**: `libs/ecui/graphical-takeoff/feature/src/lib/ecui-graphical-takeoff-feature.module.ts`

### Step 8: Add translation key

Add `canvasSidePanel.autoOpen` to the translation files (likely `assets/estimation/` i18n files or the transloco JSON files for ecui).

### Step 9: Update unit tests

**Files to update**:
- `annotation-properties.component.spec.ts` — Test that `showAutoOpen = false` hides toggle and disables auto-open behavior.
- `graphical-takeoff-calculator-toggler.spec.ts` — Test `openTakeoffCalculatorPanel()`.
- `ecui-graphical-takeoff.component.spec.ts` — Test auto-open toggle interaction:
  - With auto-open enabled, selecting annotation opens panel.
  - With auto-open enabled, deselecting annotation closes panel.
  - With auto-open disabled, annotation selection does not affect panel.
- `shared-graphical-takeoff-config-provider.spec.ts` — Test `showAutoOpenAnnotationDetails` is `false`.

### Step 10: Validate

Run:
```bash
npx nx test shared-estimating-annotations-feature
npx nx test ecui-graphical-takeoff-feature
npx nx lint shared-estimating-annotations-feature
npx nx lint ecui-graphical-takeoff-feature
```

---

## Feasibility Analysis

| Factor | Assessment |
|---|---|
| **Complexity** | **Low** — All building blocks exist. The pattern is already proven by the annotation-details auto-open implementation. |
| **Effort** | ~2-3 days including tests |
| **Risk** | Low — Changes to shared code are backwards-compatible (default `showAutoOpen = true` preserves existing behavior for hcui/livecount) |

---

## Risk Assessment

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Breaking hcui/livecount annotation-details auto-open | Low | High | `@Input() showAutoOpen` defaults to `true`, preserving existing behavior. Only ecui sets it to `false` via config. |
| Signal effect circular updates (auto-open toggling panel, panel change retriggering) | Low | Medium | The `effect()` is gated on `autoOpenEnabled()` and only fires on annotation selection changes, not panel state changes. |
| Missing translation key causing display issues | Low | Low | Add translation key early in implementation. Transloco falls back to the key string if missing. |
| `UserSettingsApi.linkedSetting` not available in injection context | Very Low | Medium | `EcuiGraphicalTakeoffComponent` is instantiated by Angular router, which provides proper injection context. Already used in `annotation-properties` successfully. |

---

## Open Questions (from Requirement Brief)

1. **Auto-Open default state**: The implementation defaults to `false` (disabled) for the takeoff calculator. This differs from annotation-details which defaults to `true`. Confirm with product.
2. **Persistence**: `UserSettingsApi.linkedSetting()` automatically persists to user settings — this provides cross-session persistence without additional work.
3. **Mutual exclusion**: Not needed. The annotation-details auto-open toggle is hidden in ecui via `showAutoOpen = false`, so there's no conflict.
4. **Panel close behavior**: The `closeRightCanvasPanel()` fully removes the panel (same as annotation-details behavior). No animation — matches existing UX.

---

## Validation Summary

| Gate | Status | Notes |
|---|---|---|
| Backend services required | **No** | UI-only feature; user settings via existing `UserSettingsApi` |
| Backend validation gate | **N/A** | Skipped — no backend services |
| Impacted files identified | **Pass** | 10+ files with exact paths and code snippets |
| Implementation plan | **Pass** | 10 steps with clear sequence |
| FR7 compliance | **Pass** | Shared code uses generic `showAutoOpen` flag; no ecui/Estimation Construct references |
| Backwards compatibility | **Pass** | `showAutoOpen` defaults to `true`; existing apps unaffected |
