# FAB UI Component Template Snippets

Quick copy-paste templates for creating new feature-flagged components.

---

## 📦 Component TypeScript Template

```typescript
import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import {
  ModusWcButton,
  ModusWcBadge,
  ModusWcTextInput,
  ModusWcLoader,
  ModusWcAlert,
} from '@trimble-oss/moduswebcomponents-angular';

@Component({
  selector: 'fabui-YOUR-COMPONENT',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButton,
    ModusWcBadge,
    ModusWcTextInput,
    ModusWcLoader,
    ModusWcAlert,
  ],
  templateUrl: './YOUR-COMPONENT.component.html',
  styleUrls: ['./YOUR-COMPONENT.component.scss'],
})
export class YourComponentComponent implements OnInit {
  // ===== Feature Flags =====
  private featureFlagsApi = inject(FeatureFlagsApi);
  
  /**
   * Corsa_AREA_FEATURE: Feature flag for [DESCRIPTION]
   * Controls visibility and availability of [FUNCTIONALITY]
   */
  showFeature = this.featureFlagsApi.getFlagStatus('Corsa_AREA_FEATURE');
  
  // ===== State Signals =====
  loading = signal(false);
  error = signal<string | null>(null);
  data = signal<any[]>([]);
  
  // ===== Lifecycle =====
  ngOnInit(): void {
    console.log('🎯 [YourComponent] Component initialized');
    // Initialize component
  }
  
  // ===== Methods =====
  // Add your methods here
}
```

---

## 📄 Component HTML Template

```html
<!-- Corsa_AREA_FEATURE: [Feature description] -->
@if (showFeature()) {
  <div class="page-container">
    
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-content">
        <div>
          <h1>Page Title</h1>
          <p class="subtitle">Page description</p>
        </div>
        <div class="header-actions">
          <modus-wc-button 
            class="action-btn"
            color="primary" 
            size="md"
            variant="fill"
            (buttonClick)="onAction()">
            <i class="modus-icons button-icon">add</i>
            <span class="button-text">Action</span>
          </modus-wc-button>
        </div>
      </div>
    </div>
    
    <!-- Loading State -->
    @if (loading()) {
      <div class="loading-container">
        <modus-wc-loader aria-label="Loading..."></modus-wc-loader>
      </div>
    }
    
    <!-- Error State -->
    @if (error()) {
      <modus-wc-alert type="error" dismissible>
        {{ error() }}
      </modus-wc-alert>
    }
    
    <!-- Main Content -->
    @if (!loading() && !error()) {
      <div class="content">
        <!-- Your component content here -->
      </div>
    }
    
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

---

## 🎨 Component SCSS Template

```scss
// Import Trimble theme for access to variables and mixins
@import 'trimbleThemes/theme.scss';

.page-container {
  background-color: var(--modus-wc-color-base-page, #f9fafb);
  padding: 0 2rem 3rem 2rem;  // CRITICAL: 0 top padding
  min-height: 100vh;
  box-sizing: border-box;
  width: 100%;
}

.content {
  // Main content area
  padding: 1rem 0;
}

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 300px;
}

// Action Button - Mobile responsive
.action-btn {
  .button-icon {
    margin-right: 8px;
  }
  .button-text {
    display: inline;
  }
}

// Mobile responsive
@media (max-width: 768px) {
  .page-container {
    padding: 1rem;
    padding-bottom: 3rem;
  }
  
  .action-btn {
    .button-text {
      display: none;  // Hide text on mobile
    }
    .button-icon {
      margin-right: 0;  // Remove margin when no text
    }
  }
  
  .page-header .header-content {
    flex-direction: row;
    align-items: flex-start;
    gap: 0.75rem;
    
    > div:first-child {
      flex: 1;
      min-width: 0;
    }
    
    h1 {
      font-size: 1.125rem;
      margin: 0 0 0.125rem 0;
      line-height: 1.3;
    }
    
    .subtitle {
      font-size: 0.75rem;
      line-height: 1.3;
      margin: 0;
    }
    
    .header-actions {
      flex-shrink: 0;
      margin-left: auto;
      align-self: flex-start;
    }
  }
}
```

---

## 🏷️ Feature Flag Model Template

Add to `libs/shared/feature-flags/model/src/lib/models/feature-flags.model.ts`:

### IFeatureToggle Interface
```typescript
// Corsa (FAB UI) Feature Flags - [AREA] Area
Corsa_AREA_FEATURE: boolean;  // [Description of feature]
```

### FeatureToggleData Class
```typescript
// Corsa (FAB UI) Feature Flags - [AREA] Area
Corsa_AREA_FEATURE: boolean;  // [Description of feature]
```

### initialFeatureData Constant
```typescript
// Corsa (FAB UI) Feature Flags - [AREA] Area (enabled by default for development)
Corsa_AREA_FEATURE: true,  // [Feature] visible during development
```

---

## 🛣️ Route Configuration Template

Add to `apps/fabui-design/src/app/app.routes.ts`:

```typescript
{
  path: 'your-route',
  loadComponent: () =>
    import('@hcworkspace/fabui-design/<domain>/feature').then(
      (m) => m.YourComponentComponent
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

---

## 🔄 NgRx Facade Integration Template

If using NgRx state management:

```typescript
import { Component, OnInit, signal, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { DataAccessFacade } from '@hcworkspace/fabui-design/shared/data-access';

@Component({
  selector: 'fabui-your-component',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './your-component.component.html',
  styleUrls: ['./your-component.component.scss'],
})
export class YourComponentComponent implements OnInit {
  // ===== Feature Flags =====
  private featureFlagsApi = inject(FeatureFlagsApi);
  showFeature = this.featureFlagsApi.getFlagStatus('Corsa_AREA_FEATURE');
  
  // ===== State Management =====
  private dataAccessFacade = inject(DataAccessFacade);
  
  // ===== State Signals =====
  data = signal<any[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);
  
  constructor() {
    // Subscribe to facade observables with takeUntilDestroyed
    this.dataAccessFacade.yourData$
      .pipe(takeUntilDestroyed())
      .subscribe(data => this.data.set(data));
    
    this.dataAccessFacade.loading$
      .pipe(takeUntilDestroyed())
      .subscribe(loading => this.loading.set(loading));
    
    this.dataAccessFacade.error$
      .pipe(takeUntilDestroyed())
      .subscribe(error => this.error.set(error));
  }
  
  ngOnInit(): void {
    // Dispatch action to load data via facade
    this.dataAccessFacade.loadYourData();
  }
}
```

---

## 📱 Modus Web Components Common Imports

Copy the imports you need:

```typescript
import {
  // Buttons & Actions
  ModusWcButton,
  
  // Inputs
  ModusWcTextInput,
  ModusWcTextarea,
  ModusWcNumberInput,
  ModusWcSelect,
  ModusWcCheckbox,
  ModusWcRadio,
  ModusWcSwitch,
  ModusWcDate,
  
  // Feedback
  ModusWcBadge,
  ModusWcAlert,
  ModusWcLoader,
  ModusWcProgress,
  ModusWcTooltip,
  
  // Layout
  ModusWcAccordion,
  ModusWcAccordionItem,
  ModusWcCard,
  ModusWcChip,
  
  // Navigation
  ModusWcTabs,
  ModusWcTabItem,
  
  // Data Display
  ModusWcTable,
  
} from '@trimble-oss/moduswebcomponents-angular';
```

---

## 🎯 Quick Start Command

Generate a new component and open it for editing:

```bash
# Generate component
npx nx g @nx/angular:component your-component \
  --project=fabui-design-<domain>-feature \
  --path=libs/fabui-design/<domain>/feature/src/lib/components \
  --standalone=true \
  --changeDetection=OnPush \
  --style=scss

# Open files for editing
code libs/fabui-design/<domain>/feature/src/lib/components/your-component/your-component.component.ts
code libs/fabui-design/<domain>/feature/src/lib/components/your-component/your-component.component.html
code libs/fabui-design/<domain>/feature/src/lib/components/your-component/your-component.component.scss
code libs/shared/feature-flags/model/src/lib/models/feature-flags.model.ts
```

---

## 📋 Search & Replace Placeholders

When using these templates, replace:

| Placeholder | Replace With | Example |
|------------|--------------|---------|
| `YOUR-COMPONENT` | kebab-case component name | `project-stats` |
| `YourComponent` | PascalCase component name | `ProjectStats` |
| `your-component` | lowercase component name | `projectstats` |
| `AREA` | Feature area | `Projects`, `Planner`, `Settings` |
| `FEATURE` | Feature name | `StatsCards`, `Timeline`, `Notifications` |
| `[DESCRIPTION]` | Feature description | "Project metrics dashboard" |
| `[FUNCTIONALITY]` | What it controls | "stats cards visibility and data loading" |

---

## 💡 Pro Tips

1. **Use VS Code multi-cursor** (Cmd/Ctrl + D) to replace placeholders quickly
2. **Copy entire templates** rather than typing from scratch
3. **Test feature flag** immediately after adding it
4. **Follow naming conventions** religiously - they matter for Statsig integration
5. **Add JSDoc comments** - future you will thank present you

---

## 🔗 Related Documentation

- [Component Generation Checklist](./component-generation-checklist.md)
- [Feature Flag Workflow](./feature-flag-workflow.mdc)
- [FAB UI Architecture](./fabui-architecture.mdc)
- [Page Header Standards](../../src/styles/_page-header.scss)

