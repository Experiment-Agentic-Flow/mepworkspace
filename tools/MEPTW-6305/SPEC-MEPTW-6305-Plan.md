# Spec — MEPTW-6305: Add Auto-Open Toggle to the Graphical Takeoff Calculator

---

## 1. Overview

- **Jira Ticket**: MEPTW-6305
- **Goal**: Relocate the Auto-Open toggle from the annotation-details panel to the takeoff calculator panel in ecui, so the takeoff calculator automatically opens/closes when annotations are selected/deselected — while hiding the legacy toggle from annotation-details.
- **Success Criteria**:
  - The takeoff calculator panel has an Auto-Open checkbox that controls automatic panel visibility based on annotation selection.
  - The annotation-details panel no longer shows or executes auto-open behavior in ecui.
  - hcui and other apps using annotation-details are unaffected (backwards compatible).
- **Priority**: Undecided (per Jira)
- **Estimated Complexity**: Low

---

## 2. Background & Context

### Business Context

After MEPTW-6282 moved the takeoff calculator out of the annotation-details side panel and into its own panel, the Auto-Open toggle remained on the annotation-details panel. Estimators using ecui need the takeoff calculator — not annotation details — to appear automatically when they select an annotation. The existing auto-open behavior on annotation-details is no longer appropriate for ecui's graphical takeoff workflow.

### User Stories

1. **As an** estimator, **I want** the takeoff calculator panel to have an Auto-Open checkbox **so that** the panel automatically opens when I select an annotation and closes when I deselect it.
2. **As an** estimator, **I want** the annotation-details panel to no longer auto-open when I select an annotation **so that** I am not forced into the annotation details workflow when I only need the takeoff calculator.
3. **As an** estimator, **I want** the Auto-Open toggle removed (hidden) from the annotation-details component **so that** there is a single, clear location for controlling auto-open behavior.
4. **As an** estimator, **I want** to be able to toggle auto-open on or off for the takeoff calculator **so that** I can choose between automatic panel management and manual control.

### Dependencies

- **MEPTW-6282** (Clones): Moved the takeoff calculator into its own side panel — prerequisite for this work. Status: Dev Test Complete.
- **MEPTW-5790** (Referenced): Spike that researched moving the takeoff calculator panel. Status: Dev Test Complete.

---

## 3. Requirements

### 3.1 Functional Requirements

| # | Requirement |
|---|---|
| FR1 | The Auto-Open toggle must be hidden from the annotation-details panel in ecui. |
| FR2 | The annotation-details panel must no longer auto-open when an annotation is selected in ecui. |
| FR3 | The takeoff calculator panel must include an Auto-Open checkbox. |
| FR4 | When Auto-Open is enabled on the takeoff calculator, selecting an annotation must automatically open the takeoff calculator panel. |
| FR5 | When Auto-Open is enabled on the takeoff calculator, deselecting an annotation must automatically close the takeoff calculator panel. |
| FR6 | When Auto-Open is disabled on the takeoff calculator, the panel must remain in its current open/closed state regardless of annotation selection. |
| FR7 | Shared code must not have any knowledge of Estimation Construct (ecui) — the implementation must remain domain-agnostic in shared layers. |

### 3.2 Non-Functional Requirements

- **Maintainability**: Shared code must remain free of ecui/Estimation Construct-specific logic. The `showAutoOpen` input and config signal are generic flags. (FR7)
- **Backwards Compatibility**: hcui and other apps using `AnnotationPropertiesComponent` must not be broken. The new `@Input() showAutoOpen` defaults to `true`, preserving existing behavior.
- **Performance**: No additional API calls or change detection impact; uses Angular signals and `effect()`.

---

## 4. Technical Architecture

### 4.1 Nx Library Structure

**No new libraries to create.** All changes modify existing libraries.

**Existing Libraries to Modify**:

| Project | Path | Type | Change |
|---|---|---|---|
| `shared-estimating-annotations-feature` | `libs/shared/estimating/annotations/feature/` | shared lib | Hide Auto-Open toggle, disable auto-open behavior |
| `shared-estimating-graphical-takeoff-api` | `libs/shared/estimating/graphical-takeoff/api/` | shared lib | Add config signal `showAutoOpenAnnotationDetails` |
| `shared-estimating-graphical-takeoff-main-feature` | `libs/shared/estimating/graphical-takeoff-main/feature/` | shared lib | Wire config signal to `<mep-annotation-properties>` |
| `ecui-graphical-takeoff-feature` | `libs/ecui/graphical-takeoff/feature/` | ecui lib | Add Auto-Open toggle, wire annotation selection to panel visibility |

**Dependency Graph Impact**:

- No new cross-domain dependencies introduced.
- `ecui-graphical-takeoff-feature` already depends on `shared-estimating-annotations-data-access` and `shared-platform-user-settings-api`.
- Layering validation: No violations — `feature` lib depends on `data-access`, `api`, and `ui` libs only.

### 4.2 Component Architecture

**Modified Smart Components**:

- `AnnotationPropertiesComponent` (shared) — gains `@Input() showAutoOpen = true` to conditionally display the toggle and gate the auto-open effect.
- `EcuiGraphicalTakeoffComponent` (ecui) — gains auto-open signal via `UserSettingsApi.linkedSetting()`, annotation selection effect, and toggle button in the header template.
- `MainGraphicalTakeoffComponent` (shared) — passes `showAutoOpenAnnotationDetails` from config to `<mep-annotation-properties>`.

**Modified Services**:

- `GraphicalTakeoffCalculatorToggler` (ecui) — gains `openTakeoffCalculatorPanel()` method and `autoOpenSettingsKey` constant.

### 4.3 State Management Strategy

**No NgRx state changes.** This feature uses:

- **Angular signals** for local component state (`autoOpenEnabled` via `UserSettingsApi.linkedSetting()`).
- **`effect()`** for reactive side effects (opening/closing panel based on annotation selection).
- **`toSignal()`** to bridge the existing `AnnotationsFacade.selectedAnnotationGroup$` NgRx selector observable into a signal.

**RxJS Subscription Management**: `toSignal()` and `effect()` automatically clean up with the component lifecycle. No manual `takeUntilDestroyed()` needed.

### 4.4 API Integration

**Backend Services Required: No**

This is a UI-only feature. User settings persistence is handled by the existing `UserSettingsApi.linkedSetting()` abstraction, which auto-syncs with user settings without new API endpoints.

### 4.5 Routing & Navigation

No routing changes required.

### 4.6 Security Implementation

No new security requirements. The feature uses:

- Angular template binding (`{{ }}`) for auto-escaping.
- Existing `UserSettingsApi` for settings persistence.
- No `bypassSecurityTrust*` usage.
- No direct DOM manipulation.

### 4.7 UI/UX Components

**Existing components reused**:

- `<mep-toggle-button>` from `SharedUserInterfaceToggleButtonModule` — already used by `AnnotationPropertiesComponent` for the same purpose. Reused in the ecui takeoff calculator header template.

---

## 5. Security Analysis

### 5.1 Threat Surface

This feature introduces **no new attack surfaces**:

- No new API endpoints.
- No new data entry points (the toggle is a boolean signal, not a free-form input).
- No new data storage (uses existing `UserSettingsApi` infrastructure).
- No new third-party integrations.
- No new authentication/authorization points.

### 5.2 Potential Threat Vectors

**Injection Risks**: None — the toggle value is a boolean signal controlled by a pre-existing `<mep-toggle-button>` component. No user-supplied strings are rendered.

**Data Exposure Risks**: None — the auto-open preference is a non-sensitive boolean value.

**Authentication & Authorization Risks**: None — no protected routes or permissions involved.

**Client-Side Risks**: None — no `localStorage`/`sessionStorage` access beyond the existing `UserSettingsApi` mechanism.

### 5.3 Security Checklist Reference

- [x] No hardcoded tokens
- [x] XSS prevention: Angular template binding used throughout
- [x] No `bypassSecurityTrust*` usage
- [x] Subscription management: `effect()` and `toSignal()` auto-cleanup
- [x] No sensitive data handled

### 5.4 Mitigation Summary

No new mitigations required. The feature operates within existing security boundaries.

---

## 6. Implementation Plan

### Phase 1: Shared Config Extension (Steps 1–2)

**Step 1**: Add `showAutoOpenAnnotationDetails` to `SharedGraphicalTakeoffConfig`

**File**: `libs/shared/estimating/graphical-takeoff/api/src/lib/shared-graphical-takeoff.config.ts`

Add an optional config property:

```typescript
/** Whether the annotation-details panel should show its Auto-Open toggle. Defaults to true for backwards compatibility. */
showAutoOpenAnnotationDetails?: Signal<boolean>;
```

**Step 2**: Wire config through `MainGraphicalTakeoffComponent`

**File**: `libs/shared/estimating/graphical-takeoff-main/feature/src/lib/containers/main-graphical-takeoff/main-graphical-takeoff.component.ts`

Expose the config signal, defaulting to `signal(true)` when not provided by the consuming app.

**File**: `libs/shared/estimating/graphical-takeoff-main/feature/src/lib/containers/main-graphical-takeoff/main-graphical-takeoff.component.html`

Pass the config value to the annotation-properties component:

```html
<mep-annotation-properties
  [showAutoOpen]="showAutoOpenAnnotationDetails()"
  [showAddersElevation]="selectedAddersElevation()?.length > 0 && enableAddersElevation()"
  [showPointText]="showPointText$ | async"
  [isIsometric]="isIsometric"
/>
```

---

### Phase 2: Annotation-Details Toggle Gating (Step 3)

**Step 3**: Add `@Input() showAutoOpen` to `AnnotationPropertiesComponent`

**File**: `libs/shared/estimating/annotations/feature/src/lib/components/annotation-properties/annotation-properties.component.ts`

Add input and gate the auto-open effect:

```typescript
@Input() showAutoOpen = true;
```

Gate the existing auto-open effect:

```typescript
effect(() => {
  const groupSupported = this.selectedAnnotationGroupSupported();
  if (this.showAutoOpen && this.autoOpenEnabled() && this.rightCanvasPanelTemplate && this.rightCanvasPanelHeaderTemplate) {
    this.setAnnotationDetailsRightCanvasPanel(groupSupported);
  }
});
```

**File**: `libs/shared/estimating/annotations/feature/src/lib/components/annotation-properties/annotation-properties.component.html`

Wrap the toggle in a conditional:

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

---

### Phase 3: Ecui Config & Toggler (Steps 4–5)

**Step 4**: Set `showAutoOpenAnnotationDetails: signal(false)` in ecui config

**File**: `libs/ecui/graphical-takeoff/feature/src/lib/application-services/shared-graphical-takeoff-config-provider.ts`

```typescript
return {
  feature_areaTool: signal(true),
  feature_multiPage: signal(true),
  showAutoOpenAnnotationDetails: signal(false),
  customWorkflowToolbarButtons: signal([...]),
};
```

**Step 5**: Extend `GraphicalTakeoffCalculatorToggler`

**File**: `libs/ecui/graphical-takeoff/feature/src/lib/application-services/graphical-takeoff-calculator-toggler.ts`

Add static key and `openTakeoffCalculatorPanel()` method:

```typescript
static readonly autoOpenSettingsKey = 'autoOpenTakeoffCalculator';

public openTakeoffCalculatorPanel() {
  this.isPanelActive.set(true);
}
```

---

### Phase 4: Ecui Auto-Open Wiring (Steps 6–8)

**Step 6**: Wire Auto-Open in `EcuiGraphicalTakeoffComponent`

**File**: `libs/ecui/graphical-takeoff/feature/src/lib/containers/graphical-takeoff/ecui-graphical-takeoff.component.ts`

Inject dependencies and add auto-open signal + effect:

```typescript
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { toSignal } from '@angular/core/rxjs-interop';

// In class body:
private readonly userSettingsApi = inject(UserSettingsApi);
private readonly annotationsFacade = inject(AnnotationsFacade);

readonly autoOpenEnabled = this.userSettingsApi.linkedSetting(
  GraphicalTakeoffCalculatorToggler.autoOpenSettingsKey, false
);

private readonly selectedAnnotationGroup = toSignal(this.annotationsFacade.selectedAnnotationGroup$);
```

Add auto-open effect in the constructor:

```typescript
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

Add `setAutoOpen` method:

```typescript
setAutoOpen(e: { value?: boolean }) {
  this.autoOpenEnabled.set(e.value);
}
```

**Step 7**: Add toggle button to the template

**File**: `libs/ecui/graphical-takeoff/feature/src/lib/containers/graphical-takeoff/ecui-graphical-takeoff.component.html`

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

**Step 8**: Import `SharedUserInterfaceToggleButtonModule`

**File**: `libs/ecui/graphical-takeoff/feature/src/lib/ecui-graphical-takeoff-feature.module.ts`

```typescript
import { SharedUserInterfaceToggleButtonModule } from '@hcworkspace/shared/user-interface/toggle-button';

// Add to imports array:
SharedUserInterfaceToggleButtonModule,
```

---

### Phase 5: Translation & Testing (Steps 9–10)

**Step 9**: Add translation key

Add `canvasSidePanel.autoOpen` to the ecui translation files (alongside the existing `canvasSidePanel.itemCalculator` key).

**Step 10**: Update unit tests

| Test File | What to Test |
|---|---|
| `annotation-properties.component.spec.ts` | `showAutoOpen = false` hides toggle and disables auto-open behavior |
| `graphical-takeoff-calculator-toggler.spec.ts` | `openTakeoffCalculatorPanel()` sets panel active |
| `ecui-graphical-takeoff.component.spec.ts` | Auto-open enabled + annotation selected → panel opens; annotation deselected → panel closes; auto-open disabled → panel state unchanged |
| `shared-graphical-takeoff-config-provider.spec.ts` | `showAutoOpenAnnotationDetails` is `signal(false)` |

---

### Phase 6: Validation

```bash
npx nx test shared-estimating-annotations-feature
npx nx test ecui-graphical-takeoff-feature
npx nx lint shared-estimating-annotations-feature
npx nx lint ecui-graphical-takeoff-feature
```

---

## 7. Testing Strategy

### Unit Test Coverage

| Component / Service | Key Test Scenarios |
|---|---|
| `AnnotationPropertiesComponent` | Toggle hidden when `showAutoOpen = false`; auto-open effect skipped when `showAutoOpen = false`; toggle visible when `showAutoOpen = true` (default) |
| `GraphicalTakeoffCalculatorToggler` | `openTakeoffCalculatorPanel()` sets `isTakeoffCalculatorPanelOpen` to `true`; `closeTakeoffCalculatorPanel()` sets it to `false`; `toggleTakeoffCalculatorPanel()` flips the value |
| `EcuiGraphicalTakeoffComponent` | Auto-open enabled + annotation selected → `openTakeoffCalculatorPanel()` called; auto-open enabled + annotation deselected → `closeTakeoffCalculatorPanel()` called; auto-open disabled → no panel state change on annotation selection; `setAutoOpen()` updates the setting |
| `MainGraphicalTakeoffComponent` | `showAutoOpenAnnotationDetails` config value passed through to `<mep-annotation-properties>` |

### 7.1 Acceptance Criteria

**Functional**:

- [ ] The annotation-details panel has the Auto-Open toggle hidden in ecui.
- [ ] The annotation-details panel does not auto-open when an annotation is selected in ecui.
- [ ] The takeoff calculator panel has an Auto-Open checkbox.
- [ ] With Auto-Open enabled, the takeoff calculator panel appears when an annotation is selected.
- [ ] With Auto-Open enabled, the takeoff calculator panel disappears when an annotation is deselected.
- [ ] With Auto-Open disabled, annotation selection/deselection does not affect the takeoff calculator panel state.
- [ ] Shared library code contains no Estimation Construct-specific references.
- [ ] hcui and other consumers of `AnnotationPropertiesComponent` retain existing auto-open behavior (toggle visible, auto-open functional).

**Technical**:

- [ ] All new code follows Angular 21+ patterns (signals, `effect()`, `@if` control flow).
- [ ] Nx dependency graph has no violations.
- [ ] All tests pass for `shared-estimating-annotations-feature` and `ecui-graphical-takeoff-feature`.
- [ ] No console errors or warnings.

---

## 8. Open Questions

| # | Question | Current Assumption | Status |
|---|---|---|---|
| 1 | Should Auto-Open default to enabled or disabled for the takeoff calculator? | Defaults to `false` (disabled) via `linkedSetting(..., false)`. | Needs product confirmation |
| 2 | Should persistence survive page reloads? | Yes — `UserSettingsApi.linkedSetting()` auto-persists to user settings. | Resolved by Technical Context |
| 3 | Is mutual exclusion between takeoff calculator and annotation-details auto-open needed? | No — annotation-details toggle is hidden in ecui, so no conflict. | Resolved |
| 4 | Panel close behavior — full close or collapse? | Full close via `closeTakeoffCalculatorPanel()`, matching existing UX. | Resolved by Technical Context |

---

## 9. Risk Assessment

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Breaking hcui/livecount annotation-details auto-open | Low | High | `@Input() showAutoOpen` defaults to `true`, preserving existing behavior. Only ecui sets it to `false` via config. |
| Signal effect circular updates (auto-open toggling panel, panel change retriggering) | Low | Medium | The `effect()` is gated on `autoOpenEnabled()` and only fires on annotation selection changes, not panel state changes. |
| Missing translation key causing display issues | Low | Low | Add `canvasSidePanel.autoOpen` key early. Transloco falls back to the key string if missing. |
| `UserSettingsApi.linkedSetting` injection context issues | Very Low | Medium | `EcuiGraphicalTakeoffComponent` is instantiated by Angular router; already used successfully in `annotation-properties`. |

---

## 10. Rollout & Migration

- **Feature Flags**: Not required — the feature is gated by the `showAutoOpenAnnotationDetails` config signal, which is set per-app. Only ecui opts in.
- **Breaking Changes**: None — all shared-layer changes default to existing behavior.
- **Migration**: No migration needed. The new config property is optional with a backwards-compatible default.

---

## 11. Appendix

### Related Tickets

| Key | Summary | Relationship |
|---|---|---|
| MEPTW-6282 | Move the takeoff calculator out of the Annotation Details side panel | Cloned from (prerequisite) |
| MEPTW-5790 | Research moving the Takeoff Calculator Panel into its own "tool" | Referenced spike |

### Reference Implementations

- **Existing auto-open pattern**: `libs/shared/estimating/annotations/feature/src/lib/components/annotation-properties/annotation-properties.component.ts` — the pattern for `UserSettingsApi.linkedSetting()` + `effect()` + `selectedAnnotationGroup$` is proven here and replicated in the ecui takeoff calculator.
- **Toggle button usage**: `libs/shared/estimating/annotations/feature/src/lib/components/annotation-properties/annotation-properties.component.html` — `<mep-toggle-button>` usage pattern.

### Files Changed Summary

| # | File | Change |
|---|---|---|
| 1 | `libs/shared/estimating/graphical-takeoff/api/src/lib/shared-graphical-takeoff.config.ts` | Add `showAutoOpenAnnotationDetails` config signal |
| 2 | `libs/shared/estimating/graphical-takeoff-main/feature/src/lib/containers/main-graphical-takeoff/main-graphical-takeoff.component.ts` | Expose config signal |
| 3 | `libs/shared/estimating/graphical-takeoff-main/feature/src/lib/containers/main-graphical-takeoff/main-graphical-takeoff.component.html` | Pass `[showAutoOpen]` to `<mep-annotation-properties>` |
| 4 | `libs/shared/estimating/annotations/feature/src/lib/components/annotation-properties/annotation-properties.component.ts` | Add `@Input() showAutoOpen`, gate effect |
| 5 | `libs/shared/estimating/annotations/feature/src/lib/components/annotation-properties/annotation-properties.component.html` | Wrap toggle in `@if (showAutoOpen)` |
| 6 | `libs/ecui/graphical-takeoff/feature/src/lib/application-services/shared-graphical-takeoff-config-provider.ts` | Set `showAutoOpenAnnotationDetails: signal(false)` |
| 7 | `libs/ecui/graphical-takeoff/feature/src/lib/application-services/graphical-takeoff-calculator-toggler.ts` | Add `autoOpenSettingsKey`, `openTakeoffCalculatorPanel()` |
| 8 | `libs/ecui/graphical-takeoff/feature/src/lib/containers/graphical-takeoff/ecui-graphical-takeoff.component.ts` | Inject dependencies, add auto-open signal + effect + handler |
| 9 | `libs/ecui/graphical-takeoff/feature/src/lib/containers/graphical-takeoff/ecui-graphical-takeoff.component.html` | Add `<mep-toggle-button>` to header template |
| 10 | `libs/ecui/graphical-takeoff/feature/src/lib/ecui-graphical-takeoff-feature.module.ts` | Import `SharedUserInterfaceToggleButtonModule` |
| 11 | Translation files | Add `canvasSidePanel.autoOpen` key |
