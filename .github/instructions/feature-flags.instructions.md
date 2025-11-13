# Feature Flags - Best Practices & Patterns

## Overview

This document defines the correct patterns for working with feature flags in the FAB UI / Corsa application and across the mepworkspace. These patterns are based on the workspace's NgRx-based feature flag system using `FeatureFlagsApi`.

---

## ✅ Correct Pattern: Use getFlagStatus() Signals

Feature flags should **always** be accessed using the `FeatureFlagsApi.getFlagStatus()` method, which returns a **Signal<boolean>**.

### Component Usage Pattern

```typescript
import { Component, inject, Signal } from '@angular/core';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Component({
  selector: 'app-my-component',
  standalone: true,
  templateUrl: './my-component.component.html'
})
export class MyComponent {
  // ✅ CORRECT - Inject FeatureFlagsApi and get Signal
  private featureFlagsApi = inject(FeatureFlagsApi);
  
  // Store the Signal - it updates reactively
  showAdvancedFeature = this.featureFlagsApi.getFlagStatus('Corsa_MyArea_AdvancedFeature');
  showBetaUI = this.featureFlagsApi.getFlagStatus('Corsa_MyArea_BetaUI');
  
  // Use in methods by calling the Signal
  onButtonClick(): void {
    if (this.showAdvancedFeature()) {
      // Feature is enabled
      this.doAdvancedThing();
    }
  }
}
```

### Template Usage Pattern

```html
<!-- ✅ CORRECT - Call the Signal directly in template -->
@if (showAdvancedFeature()) {
  <div class="advanced-feature">
    <h2>Advanced Feature</h2>
    <!-- Feature content -->
  </div>
}

<!-- Fallback for disabled feature -->
@if (!showAdvancedFeature()) {
  <div class="fallback-content">
    <p>This feature is currently unavailable.</p>
  </div>
}
```

### Service Usage Pattern

```typescript
import { Injectable, inject, Signal } from '@angular/core';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Injectable({ providedIn: 'root' })
export class NavigationStateService {
  private featureFlagsApi = inject(FeatureFlagsApi);
  
  // ✅ CORRECT - Get flag status as Signal and call it
  getFeatureFlagStatus(flagName: string): boolean {
    const flagSignal: Signal<boolean> = this.featureFlagsApi.getFlagStatus(flagName);
    return flagSignal();
  }
  
  // Or use directly for menu logic
  buildMenu(): MenuOptions[] {
    const showProjectsV2 = this.featureFlagsApi.getFlagStatus('Corsa_Projects_V2');
    
    const menu: MenuOptions[] = [
      { text: 'Home', route: '/home' }
    ];
    
    if (showProjectsV2()) {
      menu.push({ text: 'Projects', route: '/projects' });
    }
    
    return menu;
  }
}
```

---

## ❌ Incorrect Patterns - DO NOT USE

### ❌ Don't Cache Flags in Constructor

```typescript
// ❌ WRONG - Don't cache flags in constructor
export class MyComponent {
  private featureFlags: string[] = [];
  
  constructor(
    private featureFlagsApi: FeatureFlagsApi,
    private mepFeatureService: MepFeatureService // Don't use this
  ) {
    // ❌ WRONG - Don't subscribe and cache
    mepFeatureService.requestFeatureFlags()
      .pipe(take(1))
      .subscribe((flags) => {
        this.featureFlags = flags;
      });
  }
  
  // ❌ WRONG - Checking cached array instead of Signal
  getFeatureFlagStatus(flagName: string): boolean {
    return this.featureFlags.includes(flagName);
  }
}
```

**Why this is wrong:**
- Feature flags won't update reactively if changed remotely
- Unnecessary subscriptions and memory usage
- Not using the Signal-based reactive system
- `MepFeatureService` is deprecated in favor of `FeatureFlagsApi`

### ❌ Don't Use Observable Patterns

```typescript
// ❌ WRONG - Don't create Observables from flags
private showFeature$: Observable<boolean>;

constructor(private featureFlagsApi: FeatureFlagsApi) {
  this.showFeature$ = of(this.featureFlagsApi.getFlagStatus('MyFlag')());
}
```

**Why this is wrong:**
- Signals are the modern Angular pattern
- Unnecessary Observable wrapper
- Loses reactivity

---

## Feature Flag Naming Convention

All feature flags **must** follow the **three-level naming convention**:

```
<ProductName>_<Area>_<FlagName>
```

### Examples for Corsa (FAB UI)

```typescript
// ✅ CORRECT - Three-level naming
Corsa_Projects_StatsCards         // Product: Corsa, Area: Projects, Feature: StatsCards
Corsa_Projects_FiltersToolbar     // Product: Corsa, Area: Projects, Feature: FiltersToolbar
Corsa_ProjectDetails_CorsaViews   // Product: Corsa, Area: ProjectDetails, Feature: CorsaViews
Corsa_Planner_WorkPackages        // Product: Corsa, Area: Planner, Feature: WorkPackages

// ❌ WRONG - Two levels only
Corsa_StatsCards                  // Missing area
Projects_FiltersToolbar           // Missing product

// ❌ WRONG - Old naming convention
FAB_6_STATS_CARDS                 // Old ticket-based naming
```

**See memory: "Feature Flag Naming Convention" for full details.**

---

## Adding New Feature Flags

When adding a new feature flag, update **all three locations** in `feature-flags.model.ts`:

```typescript
// 1. Add to IFeatureToggle interface
export interface IFeatureToggle {
  // ... existing flags ...
  Corsa_MyArea_NewFeature: boolean;  // Add with descriptive comment
}

// 2. Add to FeatureToggleData class
export class FeatureToggleData implements IFeatureToggle {
  // ... existing flags ...
  Corsa_MyArea_NewFeature: boolean;
}

// 3. Add to initialFeatureData with default value
export const initialFeatureData: FeatureToggleData = {
  // ... existing flags ...
  Corsa_MyArea_NewFeature: true,  // true for UI prototyping, false for production
};
```

---

## UI Prototyping vs Production

### UI Prototyping Phase (Development)
- Set flags to `true` in `initialFeatureData`
- All features visible by default for rapid iteration
- Focus on UI/UX design and user feedback

```typescript
export const initialFeatureData: FeatureToggleData = {
  Corsa_Projects_StatsCards: true,      // Visible during UI prototyping
  Corsa_Projects_FiltersToolbar: true,  // Visible during UI prototyping
  // ... other flags default to true ...
};
```

### Engineering Implementation Phase (Production)
- Set flags to `false` in `initialFeatureData`
- Features hidden until backend integration complete
- Gradual rollout controlled by Statsig or remote config

```typescript
export const initialFeatureData: FeatureToggleData = {
  Corsa_Projects_AdvancedAnalytics: false,  // Hide until API ready
  Corsa_Projects_AIInsights: false,         // Hide until backend complete
  // ... flags default to false for production features ...
};
```

---

## Fallback UI for Disabled Features

Always provide user feedback when features are disabled:

```html
<!-- Show feature when enabled -->
@if (showAdvancedFeature()) {
  <div class="feature-content">
    <!-- Feature UI -->
  </div>
}

<!-- Show fallback when disabled -->
@if (!showAdvancedFeature()) {
  <div class="fallback-content">
    <div class="fallback-message">
      <i class="modus-icons fallback-icon">info</i>
      <h3>Feature Unavailable</h3>
      <p>This feature is currently unavailable.</p>
    </div>
  </div>
}
```

### Fallback CSS Pattern

```scss
.fallback-content {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  padding: 3rem 2rem;
}

.fallback-message {
  text-align: center;
  max-width: 400px;
  
  .fallback-icon {
    font-size: 48px;
    color: #d1d5db;
    margin-bottom: 1rem;
  }
  
  h3 {
    margin: 0 0 0.5rem 0;
    font-size: 1.25rem;
    font-weight: 600;
    color: #252a2e;
  }
  
  p {
    margin: 0;
    font-size: 0.875rem;
    color: #6a6e79;
  }
}
```

---

## Granular Feature Flags

Break complex features into **granular flags** for independent control:

```typescript
// ✅ CORRECT - Granular flags for each UI section
export class ProjectDetailsComponent {
  private featureFlagsApi = inject(FeatureFlagsApi);
  
  // Each major section gets its own flag
  showCorsaViews = this.featureFlagsApi.getFlagStatus('Corsa_ProjectDetails_CorsaViews');
  showModelsTab = this.featureFlagsApi.getFlagStatus('Corsa_ProjectDetails_ModelsTab');
  showViewToggle = this.featureFlagsApi.getFlagStatus('Corsa_ProjectDetails_ViewToggle');
  showAdvancedFiltering = this.featureFlagsApi.getFlagStatus('Corsa_ProjectDetails_AdvancedFiltering');
  showSidebar = this.featureFlagsApi.getFlagStatus('Corsa_ProjectDetails_Sidebar');
}

// ❌ WRONG - Single flag for entire page
showProjectDetails = this.featureFlagsApi.getFlagStatus('Corsa_ProjectDetails');
```

**Benefits:**
- Independent release cycles for each section
- Gradual rollout of complex features
- Easier debugging and rollback
- Clear ownership and accountability

---

## Testing with Feature Flags

### Unit Tests

Mock the `FeatureFlagsApi` and control flag values:

```typescript
import { signal } from '@angular/core';

describe('MyComponent', () => {
  let mockFeatureFlagsApi: jasmine.SpyObj<FeatureFlagsApi>;
  
  beforeEach(() => {
    mockFeatureFlagsApi = jasmine.createSpyObj('FeatureFlagsApi', ['getFlagStatus']);
    
    // Mock flag to return true
    mockFeatureFlagsApi.getFlagStatus.and.returnValue(signal(true));
    
    TestBed.configureTestingModule({
      providers: [
        { provide: FeatureFlagsApi, useValue: mockFeatureFlagsApi }
      ]
    });
  });
  
  it('should show feature when flag is enabled', () => {
    mockFeatureFlagsApi.getFlagStatus.and.returnValue(signal(true));
    const fixture = TestBed.createComponent(MyComponent);
    fixture.detectChanges();
    
    expect(fixture.nativeElement.querySelector('.feature-content')).toBeTruthy();
  });
  
  it('should hide feature when flag is disabled', () => {
    mockFeatureFlagsApi.getFlagStatus.and.returnValue(signal(false));
    const fixture = TestBed.createComponent(MyComponent);
    fixture.detectChanges();
    
    expect(fixture.nativeElement.querySelector('.feature-content')).toBeFalsy();
  });
});
```

---

## Summary - Quick Reference

### ✅ DO

- Use `inject(FeatureFlagsApi)` in components/services
- Call `getFlagStatus(flagName)` to get a Signal
- Call the Signal in templates: `@if (showFeature())`
- Follow three-level naming: `Product_Area_Feature`
- Add fallback UI for disabled features
- Use granular flags for complex features
- Document flags with comments in `feature-flags.model.ts`
- Default to `true` during UI prototyping
- Default to `false` for production features

### ❌ DON'T

- Don't use `MepFeatureService` (deprecated)
- Don't cache flags in constructor
- Don't subscribe to flags
- Don't create Observables from flags
- Don't use two-level naming
- Don't use ticket-based naming (FAB-6, etc.)
- Don't create monolithic flags for entire pages
- Don't skip fallback UI

---

## Related Documentation

- **Feature Flag Naming Convention Memory** - Three-level naming details
- **Feature Flag Workflow** - `.cursor/rules/feature-flag-workflow.mdc`
- **FAB UI Architecture** - `apps/fabui/.cursor/rules/fabui-architecture.mdc`
- **NgRx Facade Pattern** - See memory: "NgRx Facade Pattern"

---

**Last Updated:** November 13, 2025
**Based on:** Mike Warden's feature flag pattern fixes (commit bb77db55c45)

