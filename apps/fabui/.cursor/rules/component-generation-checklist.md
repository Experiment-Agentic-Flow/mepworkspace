# Component Generation Checklist

## Overview
This checklist ensures all new components in FAB UI (Corsa) follow established patterns and include feature flag integration from the start.

---

## ✅ Pre-Generation Checklist

### 1. **Planning Phase**
- [ ] Define component purpose and scope
- [ ] Identify which area it belongs to (Projects, ProjectDetails, Planner, Settings, etc.)
- [ ] Determine feature flag name following convention: `Corsa_<Area>_<FeatureName>`
- [ ] Decide on default flag state (usually `true` for development, `false` for production features)

### 2. **Naming Convention**
- [ ] Component name follows Angular conventions (PascalCase)
- [ ] Feature flag follows Corsa naming: `Corsa_<Area>_<FeatureName>`
  - Examples: `Corsa_Projects_StatsCards`, `Corsa_Planner_Timeline`, `Corsa_Settings_Notifications`

---

## 🚀 Generation Steps

### Step 1: Generate Component with Nx
```bash
# Use Nx generator to create the component
npx nx g @nx/angular:component <component-name> \
  --project=fabui-sandbox-feature \
  --path=libs/fabui/sandbox/feature/src/lib/components \
  --standalone=true \
  --changeDetection=OnPush \
  --style=scss
```

### Step 2: Add Feature Flag to Model
**File:** `libs/shared/feature-flags/model/src/lib/models/feature-flags.model.ts`

1. Add to `IFeatureToggle` interface:
```typescript
// Corsa (FAB UI) Feature Flags - <Area> Area
Corsa_<Area>_<FeatureName>: boolean;  // <Description of feature>
```

2. Add to `FeatureToggleData` class:
```typescript
// Corsa (FAB UI) Feature Flags - <Area> Area
Corsa_<Area>_<FeatureName>: boolean;  // <Description of feature>
```

3. Add to `initialFeatureData`:
```typescript
// Corsa (FAB UI) Feature Flags - <Area> Area (enabled/disabled by default)
Corsa_<Area>_<FeatureName>: true,  // <Feature> visible during development
```

### Step 3: Update Component TypeScript
**Pattern to follow:**

```typescript
import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import {
  ModusWcButton,
  ModusWcBadge,
  // ... other Modus components
} from '@trimble-oss/moduswebcomponents-angular';

@Component({
  selector: 'fabui-<component-name>',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButton,
    ModusWcBadge,
    // ... other imports
  ],
  templateUrl: './<component-name>.component.html',
  styleUrls: ['./<component-name>.component.scss'],
})
export class <ComponentName>Component implements OnInit {
  // ===== Feature Flags =====
  private featureFlagsApi = inject(FeatureFlagsApi);
  
  /**
   * Corsa_<Area>_<FeatureName>: Feature flag for <feature description>
   * Controls visibility and availability of <specific functionality>
   */
  showFeature = this.featureFlagsApi.getFlagStatus('Corsa_<Area>_<FeatureName>');
  
  // ===== State =====
  // ... your component state signals
  
  ngOnInit(): void {
    // Initialize component
  }
}
```

**Key Requirements:**
- [ ] Import `FeatureFlagsApi` from `@hcworkspace/shared/feature-flags/api`
- [ ] Inject `FeatureFlagsApi` using `inject()` function
- [ ] Create feature flag signal with descriptive JSDoc comment
- [ ] Use exact flag name from feature-flags.model.ts

### Step 4: Wrap Component Template
**Pattern to follow:**

```html
<!-- Corsa_<Area>_<FeatureName>: <Feature description> -->
@if (showFeature()) {
  <div class="page-container">
    <!-- Your component content here -->
    
    <!-- Page Header (if this is a page-level component) -->
    <div class="page-header">
      <div class="header-content">
        <div>
          <h1>{{ 'component.title' | transloco }}</h1>
          <p class="subtitle">{{ 'component.subtitle' | transloco }}</p>
        </div>
        <div class="header-actions">
          <!-- Action buttons -->
        </div>
      </div>
    </div>
    
    <!-- Main Content -->
    <div class="content">
      <!-- Component-specific content -->
    </div>
  </div>
} @else {
  <!-- Fallback UI when feature is disabled -->
  <div class="page-container">
    <div class="page-header">
      <div class="header-content">
        <div>
          <h1>Feature Not Available</h1>
          <p class="subtitle">This feature is currently disabled.</p>
        </div>
      </div>
    </div>
  </div>
}
```

**Key Requirements:**
- [ ] Use `@if (showFeature())` to wrap main content
- [ ] Include `@else` block with user-friendly fallback message
- [ ] Add HTML comment at top identifying the feature flag
- [ ] Follow established page container patterns

### Step 5: Apply Standard Styling with Dark Mode Support
**File:** `<component-name>.component.scss`

```scss
// Import shared page header styles (if this is a page-level component)
@import './styles/page-header';

.page-container {
  background-color: var(--modus-wc-color-base-page, #f9fafb); // Theme-aware page background
  padding: 0 2rem 3rem 2rem;  // 0 top padding
  min-height: 100vh;
  box-sizing: border-box;
  width: 100%;
  color: var(--modus-wc-color-base-content, #252a2e); // Default text color for dark mode
}

// Component-specific styles
.content {
  background-color: var(--modus-wc-color-base-100, #fff); // Theme-aware background
  color: var(--modus-wc-color-base-content, #252a2e); // Theme-aware text color
  border: 1px solid var(--modus-wc-color-base-300, #e0e1e9); // Theme-aware border
  box-shadow: var(--fab-shadow-sm); // Theme-aware shadow
  
  .title {
    color: var(--modus-wc-color-base-content, #252a2e);
  }
  
  .subtitle {
    color: var(--modus-wc-color-base-content-secondary, #6a6e79);
  }
  
  &:hover {
    background-color: var(--modus-wc-color-base-200, #f1f1f6);
  }
}

// Mobile responsive
@media (max-width: 768px) {
  .page-container {
    padding: 1rem;
    padding-bottom: 3rem;
  }
}
```

**Key Requirements:**
- [ ] **MANDATORY: Use theme-aware CSS variables** (see [Dark Mode Requirements](./dark-mode-requirements.mdc))
- [ ] **NO hardcoded colors** (`#fff`, `#000`, `rgb()`, `rgba()`)
- [ ] **Set default text color** on container element
- [ ] Use Modus design tokens (CSS variables)
- [ ] Follow page-container pattern for consistency
- [ ] Include mobile responsive breakpoints
- [ ] No inline styles in templates
- [ ] All shadows use `var(--fab-shadow-*)` variables

---

## 🧪 Testing Checklist

### Functional Testing
- [ ] Component renders correctly when flag is **enabled** (`true`)
- [ ] Component shows fallback UI when flag is **disabled** (`false`)
- [ ] No console errors or warnings
- [ ] All interactions work as expected
- [ ] Mobile responsive layout works correctly

### Feature Flag Testing
- [ ] Toggle flag in Statsig/local config - component responds correctly
- [ ] Flag state change doesn't cause errors or memory leaks
- [ ] Fallback UI is user-friendly and informative

### Code Quality
- [ ] No linter errors (`npx nx lint fabui-sandbox-feature`)
- [ ] TypeScript compiles without errors
- [ ] Follows NgRx facade pattern (if using state management)
- [ ] Uses Angular signals for reactive state
- [ ] Proper use of `takeUntilDestroyed()` for subscriptions

### Dark Mode Testing
- [ ] **Component tested in light mode** (system preference)
- [ ] **Component tested in dark mode** (system preference)
- [ ] All text is readable in both themes
- [ ] All backgrounds are visible in both themes
- [ ] All borders are visible in both themes
- [ ] Hover states work correctly in both themes
- [ ] No hardcoded colors found (search for `#`, `rgb(`, `rgba(`)
- [ ] All shadows use theme-aware variables

---

## 📋 Routing Integration (If Applicable)

If the component is a routable page, add to `apps/fabui/src/app/app.routes.ts`:

```typescript
{
  path: '<route-path>',
  loadComponent: () =>
    import('libs/fabui/sandbox/feature/src/lib/components/<component-name>/<component-name>.component').then(
      (m) => m.<ComponentName>Component
    ),
  canActivate: [canActivateWithValidAuthentication],
  data: {
    topBarElements: {
      isToggleAndTitleHidden: false,
      isApplicationIconInteractive: true,
      isGainsightHidden: true,
      isUserSettingsHidden: false,
    },
    isSidebarShown: true,
    menuType: menuType.home,
  },
}
```

**Note:** No additional feature flag check needed in routing - the component handles it internally.

---

## 📝 Documentation Checklist

### Code Documentation
- [ ] JSDoc comments for feature flag explaining purpose
- [ ] Complex logic has inline comments
- [ ] Public methods have JSDoc documentation

### Component README (for complex components)
Create `<component-name>/README.md`:

```markdown
# <ComponentName>

## Purpose
Brief description of what this component does.

## Feature Flag
- **Flag Name:** `Corsa_<Area>_<FeatureName>`
- **Default State:** `true` (development) / `false` (production)
- **Controlled Features:**
  - Feature 1
  - Feature 2

## Usage
\`\`\`html
<fabui-<component-name>></fabui-<component-name>>
\`\`\`

## Inputs
| Input | Type | Description |
|-------|------|-------------|
| input1 | string | Description |

## Outputs
| Output | Type | Description |
|--------|------|-------------|
| output1 | EventEmitter | Description |

## Dependencies
- Modus Web Components
- NgRx Facade (if applicable)
```

---

## ✅ Final Verification

Before committing:
- [ ] All checklist items above are complete
- [ ] Component follows FAB UI patterns and conventions
- [ ] Feature flag is properly integrated
- [ ] **Dark mode support verified** (see [Dark Mode Requirements](./dark-mode-requirements.mdc))
- [ ] Code is tested and working
- [ ] No linter errors
- [ ] Committed with clear commit message following branch naming conventions

---

## 🎯 Quick Reference: Feature Flag Naming Convention

**Format:** `<ProductName>_<Area>_<FlagName>`

**Examples:**
- `Corsa_Projects_StatsCards`
- `Corsa_Projects_FiltersToolbar`
- `Corsa_ProjectDetails_CorsaViews`
- `Corsa_Planner_Timeline`
- `Corsa_Settings_Notifications`

**Benefits:**
- Clear ownership (Product name)
- Granular control (Area + specific feature)
- Prevents naming conflicts
- Independent release cycles

---

## 💡 Tips

1. **Always start with the feature flag** - Define it in the model BEFORE generating the component
2. **Test both states** - Verify component works with flag enabled AND disabled
3. **Think granularly** - Each independently releasable feature should have its own flag
4. **Document your intent** - Use JSDoc comments to explain what the flag controls
5. **Default to true in dev** - Makes it easier for developers to see and test features
6. **Default to false in prod** - Ensures features only release when explicitly enabled

---

## 🚨 Common Pitfalls to Avoid

❌ **DON'T:**
- Generate component without planning feature flag first
- Forget to add flag to all three places in feature-flags.model.ts
- Use generic flag names like `newFeature` or `testFlag`
- Skip the `@else` fallback block in templates
- Mix multiple features under one flag (unless intentional)

✅ **DO:**
- Follow the three-level naming convention
- Add descriptive JSDoc comments
- Test both enabled and disabled states
- Provide user-friendly fallback UI
- Break large features into multiple granular flags

