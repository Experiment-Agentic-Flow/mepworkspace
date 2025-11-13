# Angular Standalone Components - Best Practices

## Overview

As of Angular 19+, the FAB UI / Corsa application uses **standalone components** exclusively. Feature modules (NgModules) have been **deprecated** and removed from the architecture. This document defines the correct patterns for creating and using standalone components.

---

## ✅ Standalone Component Pattern

### Component Declaration

All components should be declared as **standalone: true**:

```typescript
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import {
  ModusWcButton,
  ModusWcBadge,
} from '@trimble-oss/moduswebcomponents-angular';

@Component({
  selector: 'app-my-feature',
  standalone: true,  // ✅ REQUIRED
  imports: [
    // Import what you need directly
    CommonModule,
    RouterModule,
    ModusWcButton,
    ModusWcBadge,
  ],
  templateUrl: './my-feature.component.html',
  styleUrls: ['./my-feature.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]  // For Modus Web Components
})
export class MyFeatureComponent {
  // Component logic
}
```

### Key Points

1. **`standalone: true`** - Always required
2. **`imports: []`** - Import dependencies directly (CommonModule, components, directives, pipes)
3. **`schemas: [CUSTOM_ELEMENTS_SCHEMA]`** - Required for Modus Web Components
4. **No `declarations`** - Not used in standalone components
5. **No `providers`** - Use `providedIn: 'root'` in services instead

---

## ✅ Correct Routing Pattern

### Lazy Load Components Directly

Routes should **directly import components**, not feature modules:

```typescript
// apps/fabui/src/app/app.routes.ts
import { Route } from '@angular/router';
import { canActivateWithValidAuthentication } from './guards/auth.guard';

export const appRoutes: Route[] = [
  // ✅ CORRECT - Direct component import
  {
    path: 'projects',
    loadComponent: () => 
      import('libs/fabui/learning/feature/src/lib/components/projects/projects.component')
        .then(m => m.ProjectsComponent),
    canActivate: [canActivateWithValidAuthentication],
  },
  
  // ✅ CORRECT - Another example
  {
    path: 'projects/:projectSlug',
    loadComponent: () => 
      import('libs/fabui/learning/feature/src/lib/components/project-details/project-details.component')
        .then(m => m.ProjectDetailsComponent),
    canActivate: [canActivateWithValidAuthentication],
  },
  
  // ✅ CORRECT - Child routes with standalone components
  {
    path: 'settings',
    loadComponent: () => 
      import('libs/fabui/settings/feature/src/lib/settings-shell/settings-shell.component')
        .then(m => m.SettingsShellComponent),
    children: [
      {
        path: 'company',
        loadComponent: () => 
          import('libs/fabui/settings/feature/src/lib/company-settings/company-settings.component')
            .then(m => m.CompanySettingsComponent),
      },
    ],
  },
];
```

### ❌ WRONG - Don't Use Feature Modules

```typescript
// ❌ WRONG - Don't create feature modules
@NgModule({
  declarations: [MyComponent],
  imports: [CommonModule],
  exports: [MyComponent]
})
export class MyFeatureModule { }

// ❌ WRONG - Don't load modules in routes
{
  path: 'my-feature',
  loadChildren: () => 
    import('@hcworkspace/fabui/my-feature/feature')
      .then(m => m.MyFeatureModule)  // Don't do this
}
```

**Why this is wrong:**
- Feature modules are deprecated in Angular 19+
- Standalone components are simpler and more efficient
- Direct imports improve tree-shaking and bundle size
- Better lazy loading performance

---

## Library Structure (Nx Libraries)

### Feature Library Structure

```
libs/fabui/learning/feature/
├── src/
│   ├── lib/
│   │   ├── components/
│   │   │   ├── projects/
│   │   │   │   ├── projects.component.ts        // Standalone component
│   │   │   │   ├── projects.component.html
│   │   │   │   ├── projects.component.scss
│   │   │   │   └── projects.component.spec.ts
│   │   │   └── project-details/
│   │   │       ├── project-details.component.ts  // Standalone component
│   │   │       ├── project-details.component.html
│   │   │       ├── project-details.component.scss
│   │   │       └── project-details.component.spec.ts
│   └── index.ts  // Public API (optional, for shared components)
```

### Public API Exports (index.ts)

If you need to export components for use in other libraries:

```typescript
// libs/fabui/learning/feature/src/index.ts

// ✅ CORRECT - Export standalone components directly
export { ProjectsComponent } from './lib/components/projects/projects.component';
export { ProjectDetailsComponent } from './lib/components/project-details/project-details.component';

// ❌ WRONG - Don't export feature modules
export { MyFeatureModule } from './lib/my-feature.module';  // Don't do this
```

**Note:** In most cases, you don't need `index.ts` exports for route components. Direct imports in routes work fine.

---

## Importing Third-Party Libraries

### Modus Web Components

```typescript
import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import {
  ModusWcButton,
  ModusWcBadge,
  ModusWcAlert,
  ModusWcLoader,
} from '@trimble-oss/moduswebcomponents-angular';

@Component({
  selector: 'app-my-component',
  standalone: true,
  imports: [
    ModusWcButton,
    ModusWcBadge,
    ModusWcAlert,
    ModusWcLoader,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],  // ✅ Required for Web Components
  template: `
    <modus-wc-button color="primary">Click Me</modus-wc-button>
    <modus-wc-badge color="success">New</modus-wc-badge>
  `
})
export class MyComponent { }
```

### Common Angular Modules

```typescript
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';  // *ngIf, *ngFor, pipes
import { RouterModule } from '@angular/router';  // routerLink, router-outlet
import { ReactiveFormsModule } from '@angular/forms';  // FormGroup, FormControl
import { HttpClientModule } from '@angular/common/http';  // HttpClient

@Component({
  selector: 'app-my-component',
  standalone: true,
  imports: [
    CommonModule,        // For structural directives
    RouterModule,        // For routing directives
    ReactiveFormsModule, // For reactive forms
    HttpClientModule,    // For HTTP client (if needed locally)
  ],
  template: `
    <div *ngIf="showContent">
      <a routerLink="/home">Home</a>
    </div>
  `
})
export class MyComponent { }
```

---

## Services and Dependency Injection

### Service Pattern

Services should use `providedIn: 'root'` for app-wide availability:

```typescript
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'  // ✅ CORRECT - Available app-wide
})
export class ProjectsService {
  private http = inject(HttpClient);
  
  getProjects() {
    return this.http.get('/api/projects');
  }
}
```

### Component-Level Providers (Rare)

Only use component `providers` for component-scoped services:

```typescript
@Component({
  selector: 'app-my-component',
  standalone: true,
  providers: [
    MyComponentScopedService  // ✅ Only if this service is component-specific
  ],
  template: `...`
})
export class MyComponent { }
```

---

## Shared Components and Utilities

### Reusable Component Pattern

Create standalone components that can be imported anywhere:

```typescript
// libs/shared/ui/button/src/lib/custom-button.component.ts
import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-custom-button',
  standalone: true,
  imports: [CommonModule],
  template: `
    <button [class]="variant" (click)="onClick.emit()">
      <ng-content></ng-content>
    </button>
  `,
  styles: [`
    button { padding: 0.5rem 1rem; border-radius: 0.25rem; }
    .primary { background: blue; color: white; }
    .secondary { background: gray; color: white; }
  `]
})
export class CustomButtonComponent {
  @Input() variant: 'primary' | 'secondary' = 'primary';
  @Output() onClick = new EventEmitter<void>();
}
```

### Using Shared Components

```typescript
import { Component } from '@angular/core';
import { CustomButtonComponent } from '@hcworkspace/shared/ui/button';

@Component({
  selector: 'app-my-page',
  standalone: true,
  imports: [CustomButtonComponent],  // ✅ Import directly
  template: `
    <app-custom-button variant="primary" (onClick)="handleClick()">
      Click Me
    </app-custom-button>
  `
})
export class MyPageComponent { }
```

---

## Migration from NgModules

If you find old NgModule-based code, migrate it:

### Before (NgModule)

```typescript
// ❌ OLD PATTERN - Feature Module
@NgModule({
  declarations: [
    ProjectsComponent,
    ProjectDetailsComponent,
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    ModusWcButton,
  ],
  exports: [ProjectsComponent]
})
export class ProjectsFeatureModule { }
```

### After (Standalone)

```typescript
// ✅ NEW PATTERN - Standalone Component
@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ModusWcButton,
  ],
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.scss']
})
export class ProjectsComponent { }

// Routes defined in app.routes.ts with loadComponent()
```

---

## Testing Standalone Components

### Unit Test Pattern

```typescript
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MyComponent } from './my.component';
import { signal } from '@angular/core';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('MyComponent', () => {
  let component: MyComponent;
  let fixture: ComponentFixture<MyComponent>;
  let mockFeatureFlagsApi: jasmine.SpyObj<FeatureFlagsApi>;

  beforeEach(async () => {
    mockFeatureFlagsApi = jasmine.createSpyObj('FeatureFlagsApi', ['getFlagStatus']);
    mockFeatureFlagsApi.getFlagStatus.and.returnValue(signal(true));

    await TestBed.configureTestingModule({
      imports: [MyComponent],  // ✅ Import the component itself
      providers: [
        { provide: FeatureFlagsApi, useValue: mockFeatureFlagsApi }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(MyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
```

**Key Difference:** Import the component in `imports: []`, not `declarations: []`.

---

## Main Application Setup

### main.ts Pattern

```typescript
// apps/fabui/src/main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';
import { defineCustomElements } from '@trimble-oss/moduswebcomponents/loader';

// ✅ Define Modus Web Components
defineCustomElements();

// ✅ Bootstrap standalone app component
bootstrapApplication(AppComponent, appConfig)
  .catch((err) => console.error(err));
```

### app.config.ts Pattern

```typescript
// apps/fabui/src/app/app.config.ts
import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideStore } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { appRoutes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(appRoutes),
    provideHttpClient(),
    provideStore(),
    provideEffects(),
    // ... other providers
  ]
};
```

---

## Summary - Quick Reference

### ✅ DO

- Use `standalone: true` on all components
- Import dependencies directly in component `imports: []`
- Use `loadComponent()` in routes, not `loadChildren()`
- Use `providedIn: 'root'` for services
- Add `CUSTOM_ELEMENTS_SCHEMA` for Modus Web Components
- Import `CommonModule` for structural directives
- Test standalone components by importing them in `TestBed.configureTestingModule()`

### ❌ DON'T

- Don't create feature modules (NgModules)
- Don't use `declarations: []`
- Don't use `loadChildren()` for modules
- Don't export modules from `index.ts`
- Don't use `@NgModule` decorator (except for legacy code that must be maintained)
- Don't forget `CUSTOM_ELEMENTS_SCHEMA` when using Web Components

---

## Related Documentation

- **FAB UI Architecture** - `apps/fabui/.cursor/rules/fabui-architecture.mdc`
- **Feature Flags** - `.github/instructions/feature-flags.instructions.md`
- **Angular Official Standalone Guide** - https://angular.dev/guide/components/importing

---

**Last Updated:** November 13, 2025
**Based on:** Mike Warden's NgModule removal (commit e68a60263e9)

