# 🚀 Quick Guide: Creating New Feature-Flagged Components

**TL;DR:** Always add feature flags BEFORE you write component code!

---

## ⚡ 5-Minute Workflow

### 1️⃣ Define Your Feature Flag (2 min)

**Open:** `libs/shared/feature-flags/model/src/lib/models/feature-flags.model.ts`

**Add to THREE places:**

```typescript
// 1. IFeatureToggle interface (line ~50)
Corsa_YourArea_YourFeature: boolean;  // Description

// 2. FeatureToggleData class (line ~110)
Corsa_YourArea_YourFeature: boolean;  // Description

// 3. initialFeatureData (line ~150)
Corsa_YourArea_YourFeature: true,  // Enabled for dev
```

**Naming Rules:**

- ✅ `Corsa_Projects_StatsCards`
- ✅ `Corsa_Planner_Timeline`
- ✅ `Corsa_Settings_Notifications`
- ❌ `newFeature` (no product/area)
- ❌ `FAB_6_STATS` (use Corsa, not FAB)

---

### 2️⃣ Generate Component (1 min)

```bash
# Replace <domain> with your feature domain (e.g., projects, settings, shared)
npx nx g @nx/angular:component your-component \
  --project=fabui-design-<domain>-feature \
  --path=libs/fabui-design/<domain>/feature/src/lib/components \
  --standalone=true \
  --changeDetection=OnPush \
  --style=scss
```

---

### 3️⃣ Add Feature Flag to Component TS (1 min)

**File:** `your-component.component.ts`

```typescript
import { Component, inject } from '@angular/core';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Component({
  // ... config
})
export class YourComponentComponent {
  // Feature Flag
  private featureFlagsApi = inject(FeatureFlagsApi);

  /**
   * Corsa_YourArea_YourFeature: Controls [what it does]
   */
  showFeature = this.featureFlagsApi.getFlagStatus('Corsa_YourArea_YourFeature');
}
```

---

### 4️⃣ Wrap Template with @if (1 min)

**File:** `your-component.component.html`

```html
<!-- Corsa_YourArea_YourFeature: Feature description -->
@if (showFeature()) {
<div class="page-container">
  <!-- Your content -->
</div>
} @else {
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

---

## ✅ Done! Verification Checklist

Quick sanity check before you commit:

- [ ] Feature flag added to **all 3 places** in feature-flags.model.ts
- [ ] Component injects `FeatureFlagsApi`
- [ ] Component has `showFeature` signal
- [ ] Template wrapped with `@if (showFeature())`
- [ ] Template has `@else` fallback
- [ ] No linter errors (`npx nx lint fabui-design-<domain>-feature`)

---

## 📚 Full Documentation

For detailed documentation, see:

- **[Component Generation Checklist](./component-generation-checklist.md)** - Complete step-by-step guide
- **[Component Template Snippets](./component-template-snippet.md)** - Copy-paste code templates
- **[Feature Flag Workflow](../product/feature-flag-workflow.mdc)** - How feature flags work in the project

---

## 🎯 Feature Flag Naming Pattern

```
Corsa_<Area>_<Feature>
  │      │       │
  │      │       └─ Specific feature (PascalCase)
  │      └───────── Functional area (Projects, Planner, Settings)
  └──────────────── Product name (always Corsa for FAB UI)
```

**Areas in FAB UI:**

- `Projects` - Project list and management
- `ProjectDetails` - Individual project details
- `Planner` - Planning and scheduling
- `Workshop` - Workshop/fabrication
- `Settings` - Application settings
- `Dev` - Development/test components

---

## 💡 Why Feature Flags Matter

**Without Feature Flags:**

- ❌ Can't test in production safely
- ❌ All-or-nothing releases
- ❌ Hard to roll back features
- ❌ Can't do gradual rollouts

**With Feature Flags:**

- ✅ Test in production with flags off
- ✅ Enable features incrementally
- ✅ Instant rollback (just toggle flag)
- ✅ A/B testing possible
- ✅ Per-customer feature control

---

## 🚨 Common Mistakes

| Mistake                     | Fix                                       |
| --------------------------- | ----------------------------------------- |
| "I'll add the flag later"   | ❌ Add it FIRST! Harder to retrofit       |
| Only adding flag to 1 place | ❌ Must add to all 3 places in model      |
| Using generic flag names    | ❌ Follow `Corsa_Area_Feature` convention |
| No @else block in template  | ❌ Always provide fallback UI             |
| Testing only enabled state  | ❌ Test both enabled AND disabled         |

---

## 🎓 Example: Real Implementation

**Scenario:** Adding a new "Project Timeline" feature to the Planner area

### 1. Feature Flag Definition

```typescript
// In feature-flags.model.ts

// IFeatureToggle interface
Corsa_Planner_Timeline: boolean;  // Interactive Gantt chart timeline

// FeatureToggleData class
Corsa_Planner_Timeline: boolean;  // Interactive Gantt chart timeline

// initialFeatureData
Corsa_Planner_Timeline: true,  // Timeline visible during development
```

### 2. Component Generation

```bash
npx nx g @nx/angular:component planner-timeline \
  --project=fabui-design-shared-feature \
  --path=libs/fabui-design/shared/feature/src/lib/components/planner \
  --standalone=true
```

### 3. Component TypeScript

```typescript
import { Component, inject } from '@angular/core';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Component({
  selector: 'fabui-planner-timeline',
  standalone: true,
  // ...
})
export class PlannerTimelineComponent {
  private featureFlagsApi = inject(FeatureFlagsApi);

  /**
   * Corsa_Planner_Timeline: Controls visibility of interactive Gantt timeline
   */
  showTimeline = this.featureFlagsApi.getFlagStatus('Corsa_Planner_Timeline');
}
```

### 4. Component Template

```html
<!-- Corsa_Planner_Timeline: Interactive Gantt chart timeline -->
@if (showTimeline()) {
<div class="timeline-container">
  <!-- Gantt chart implementation -->
</div>
} @else {
<div class="timeline-container">
  <p>Timeline feature is not available.</p>
</div>
}
```

---

## 📞 Need Help?

- Check the [Component Generation Checklist](./component-generation-checklist.md)
- Review existing components: `projects.component.ts`, `project-details.component.ts`
- Look at the [Feature Flag Memory](../../.cursor/memories/) for naming conventions

---

**Remember:** Feature flags are not optional - they're a core part of our development workflow! 🎯
