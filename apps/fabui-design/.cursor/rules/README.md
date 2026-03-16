# fabui-design Development Rules

> Comprehensive development guidelines for the fabui-design application (Corsa fabrication UI)

---

## 🎯 Quick Navigation

| I Want To...                       | Go To...                                                                                  |
| ---------------------------------- | ----------------------------------------------------------------------------------------- |
| **Understand what we're building** | [Corsa Unified PRD](#tier-1-architecture--core-patterns-required-reading)                 |
| **Learn code organization**        | [FAB UI Architecture](#tier-1-architecture--core-patterns-required-reading)               |
| **See real examples**              | [Angular Patterns](#tier-2-development-guides)                                            |
| **Understand Mike's expectations** | [Mike's Workflow Patterns](#tier-3-quality-standards--mikes-bar) ⭐                       |
| **Check before committing**        | [Pre-Commit Checklist](./mikes-workflow-patterns.mdc#pre-commit-checklist-mikes-standard) |
| **Fix console.log issues**         | [No Console.log](./no-console-log.mdc)                                                    |
| **Write better commit messages**   | [Commit Conventions](./commit-conventions.mdc)                                            |
| **Use Modus components**           | [Modus Components](./modus-components.mdc)                                                |
| **Check for ::ng-deep**            | [No ::ng-deep](./no-ng-deep.mdc) ⚠️                                                       |
| **Implement a new feature**        | [Creating a New Feature](#creating-a-new-feature)                                         |

---

## 📚 Core Rule Sets (Priority Order)

### 🎯 Tier 1: Architecture & Core Patterns (REQUIRED READING)

1. **[Corsa Unified PRD](./corsa-unified-prd.mdc)** - Product Requirements & Complete Specification

   - System overview and executive summary
   - Project & ecosystem integration (Trimble Connect, Project Sight)
   - Detailed feature specifications
   - User personas and workflows
   - AI and automation capabilities
   - Success metrics
   - **READ THIS FIRST** to understand what you're building

2. **[fabui-design Architecture](./fabui-architecture.mdc)** ⭐ **CRITICAL**

   - Directory structure (apps vs libs)
   - Two-component pattern (page + feature)
   - Data access layer (models, services, NgRx state)
   - Feature layer (components, styles)
   - Import patterns and barrel exports
   - Routing patterns
   - Shared styles and page containers
   - **This defines HOW we organize fabui-design code**

3. **[Angular Patterns](./angular-patterns.mdc)** ⭐ **REQUIRED** (includes Modern Patterns)

   - NgRx Facade pattern (practical examples)
   - Signal-based reactivity (computed, effect, toSignal)
   - Subscription management with takeUntilDestroyed()
   - Grid state management patterns
   - Modern control flow syntax (`@if`, `@for`)
   - Component architecture
   - **Real-world patterns from Mike Warden's refactoring**

4. **[NgRx State Management](./ngrx-state-management.mdc)** ⭐ **REQUIRED**

   - Facade pattern (NEVER inject Store directly)
   - Actions (triplet pattern: action, success, failure)
   - Reducers and state shape
   - Effects for side effects
   - Selectors for data access
   - Component usage patterns
   - Testing NgRx components
   - **This is how we manage shared state**

5. **[Modus Components](./modus-components.mdc)** ⭐ **fabui-design ONLY**
   - Component naming: **ModusWc prefix + Component suffix** (ModusWcButtonComponent, ModusWcBadgeComponent, etc.)
   - HTML tags: **modus-wc- prefix** (`<modus-wc-button>`, `<modus-wc-badge>`, etc.)
   - No CUSTOM_ELEMENTS_SCHEMA required
   - Form inputs, buttons, cards, progress bars
   - **Package:** `@hcworkspace/fabui-design/ui-components`
   - **For grids, use DevExtreme components**

---

### 🛠️ Tier 2: Development Guides

7. **[Component File Structure](./component-file-structure.mdc)** ⭐ **MANDATORY**

   - All components MUST use separate `.html` and `.scss` files
   - NO inline `template` or `styles` in `@Component` decorator
   - Use `templateUrl` and `styleUrls` instead
   - Exception: test files (`.spec.ts`) may use inline templates
   - Migration guide for converting existing components
   - **This ensures maintainable, tooling-friendly components**

8. **[TypeScript Standards](./typescript-standards.mdc)**

   - Strict mode (required)
   - No `any` types
   - Type guards and narrowing
   - Interface design
   - Generics and utility types
   - Null safety
   - Documentation with TSDoc

9. **[Feature Flag Workflow](./feature-flag-workflow.mdc)**

   - UI prototyping workflow
   - Engineering implementation workflow
   - Feature flag removal process
   - Granular feature flags pattern

10. **[Testing Standards](./testing-standards.mdc)**

    - Test pyramid and coverage goals (80%+)
    - Unit testing (components, services, pipes)
    - Integration testing
    - E2E testing with Playwright
    - Test utilities and helpers
    - Best practices (AAA pattern, descriptive names)

11. **[Implementation Guides](./implementation-guides.mdc)**
    - Feature development workflows
    - Integration patterns
    - Code quality standards for AI-generated components
    - Separation of concerns
    - Localization requirements
    - Branch management

---

### ✅ Tier 3: Quality Standards & Mike's Bar

11. **[Mike's Workflow Patterns](./mikes-workflow-patterns.mdc)** ⭐ **NEW - QUALITY CHECKLIST**

    - **Mike's Golden Rule:** Production safety first
    - Feature flags default to `false` (controlled by Statsig)
    - No console.log in production code
    - Tests must pass before committing
    - Feature flags initialized in constructor
    - Small, focused commits with clear messages
    - Proactive code quality maintenance
    - **Pre-commit checklist for every commit**
    - See also: [No Console.log](./no-console-log.mdc), [Commit Conventions](./commit-conventions.mdc)

12. **[Code Quality](./code-quality.mdc)**
    - SOLID principles
    - DRY, YAGNI, KISS
    - Code organization
    - Naming conventions
    - Error handling
    - Performance optimization
    - Security best practices
    - Code review checklist

---

### 📖 Tier 4: Detailed References & Patterns

13. **[Commit Conventions](./commit-conventions.mdc)**

    - Conventional commit format
    - Good vs bad examples
    - Feature flag commits
    - Breaking changes

14. **[No Console.log](./no-console-log.mdc)**

    - Console.log prohibition details
    - Logger utility usage
    - Pre-commit search commands

15. **[Modus Icons](./modus-icons.mdc)**

    - Available icon names
    - Icon usage patterns
    - Size and color customization

16. **[Component Styling Principles](./component-styling-principles.mdc)**

- Variants first, CSS last
- Color variables and tokens
- Spacing standards (rem units)
- Icon implementation rules

17. **[Page Layout Standards](./page-layout-standards.mdc)**

    - Page container patterns
    - Page header standards
    - Responsive breakpoints

18. **[Fixed Header Pattern](./fixed-header-pattern.mdc)**

    - Sticky header implementation
    - Z-index hierarchy
    - Scroll behavior

19. **[Modal Form Alignment Pattern](./modal-form-alignment-pattern.mdc)**

    - Modal form layout
    - Field alignment rules
    - Grid patterns

20. **[Card Design Standards](./card-design-standards.mdc)**

    - Card height standards
    - Card grid layouts
    - Full-width patterns

21. **[File Organization](./file-organization.mdc)**
    - File structure rules
    - Naming conventions

---

### 🚀 Tier 5: Implementation Examples

22. **[Planner Implementation Guide](./planner-implementation-guide.mdc)**

    - Planner feature architecture
    - Drag-and-drop implementation
    - Work package splitting
    - Timeline management

23. **[Enhanced Split Modal Implementation](./enhanced-split-modal-implementation.mdc)**
    - Modal component patterns
    - Split view implementation
    - Form handling in modals

---

### 🧪 Testing Tools

24. **[Chrome DevTools Testing](./chrome-devtools-testing.mdc)**
    - Browser automation for testing
    - Page interaction and navigation
    - Element inspection
    - Network and console monitoring

---

## 🚀 Quick Start Checklist

### For New fabui-design Developers

**Phase 1: Understanding (Day 1)**

- [ ] **Read Corsa Unified PRD** - Understand the product (30 min)
- [ ] **Read fabui-design Architecture** - Understand code organization (20 min)
- [ ] **Read Angular Patterns** - Modern patterns and real examples (25 min)
- [ ] **Read NgRx State Management** - Learn state patterns (20 min)
- [ ] **Read Modus Components** - Learn UI library (15 min)
- [ ] **Skim TypeScript Standards** - Type safety rules (10 min)

**Phase 2: Quality Standards (Day 1)**

- [ ] **Read Mike's Workflow Patterns** ⭐ - Understand quality expectations (15 min)
- [ ] **Print Pre-Commit Checklist** - Keep at your desk
- [ ] **Bookmark for reference** - Keep rules open while coding

**Total time:** ~2.5 hours to become productive

### Before Your First Commit

- [ ] Review [Mike's Workflow Patterns](./mikes-workflow-patterns.mdc) pre-commit checklist
- [ ] Verify feature flags are set to `false`
- [ ] Remove any console.log statements
- [ ] Ensure tests pass
- [ ] Follow commit message conventions

---

## 📋 Creating a New Feature

### Step-by-Step Process

```bash
# Replace <domain> with your feature domain (e.g., projects, settings, shared)

# 1. Create model in data-access
touch libs/fabui-design/<domain>/data-access/src/lib/models/my-feature.model.ts

# 2. Create service in data-access
touch libs/fabui-design/<domain>/data-access/src/lib/services/my-feature.service.ts

# 3. Create NgRx state (if shared across components)
mkdir -p libs/fabui-design/<domain>/data-access/src/lib/+state/my-feature
# Create actions, reducer, effects, selectors, facade

# 4. Export from data-access
# Add exports to libs/fabui-design/<domain>/data-access/src/index.ts

# 5. Create component folder
mkdir -p libs/fabui-design/<domain>/feature/src/lib/components/my-feature

# 6. Create components
touch libs/fabui-design/<domain>/feature/src/lib/components/my-feature/my-feature-page.component.ts
touch libs/fabui-design/<domain>/feature/src/lib/components/my-feature/my-feature.component.ts
touch libs/fabui-design/<domain>/feature/src/lib/components/my-feature/my-feature.component.html
touch libs/fabui-design/<domain>/feature/src/lib/components/my-feature/my-feature.component.scss
touch libs/fabui-design/<domain>/feature/src/lib/components/my-feature/my-feature.component.spec.ts

# 7. Export from feature
# Add exports to libs/fabui-design/<domain>/feature/src/index.ts

# 8. Add route
# Update apps/fabui-design/src/app/app.routes.ts

# 9. Add menu item
# Update apps/fabui-design/src/app/module-services/navigation-state.service.ts

# 10. Test
npx nx test fabui-design
npx nx serve fabui-design
```

### Feature Checklist

- [ ] Model created in `data-access/models/`
- [ ] Service created in `data-access/services/`
- [ ] NgRx state created (actions, reducer, effects, selectors, facade)
- [ ] Exports added to `data-access/src/index.ts`
- [ ] Page component created (route wrapper)
- [ ] Feature component created with `.ts`, `.html`, `.scss`, `.spec.ts`
- [ ] Component uses Modus components (`ModusWc*Component`)
- [ ] Component uses NgRx Facade (never inject Store)
- [ ] Component uses signals for local state
- [ ] Component uses `takeUntilDestroyed()` for subscriptions
- [ ] Exports added to `feature/src/index.ts`
- [ ] Route added to `app.routes.ts`
- [ ] Menu item added to navigation service
- [ ] Unit tests written and passing
- [ ] Linting passes (`npx nx lint fabui-design`)
- [ ] Code follows fabui-design architecture patterns

---

## 🎯 Key fabui-design Principles

### ALWAYS

✅ Use standalone components  
✅ Use modern control flow (`@if`, `@for`)  
✅ Use signals for local state  
✅ Use Modus components (`ModusWc*Component` from `@hcworkspace/fabui-design/ui-components`)  
✅ Use DevExtreme for grids  
✅ Use NgRx Facade pattern (never inject Store)  
✅ Use `takeUntilDestroyed()` for subscriptions  
✅ Place code in `libs/fabui-design/<domain>/` (not `apps/fabui-design/src/app/`)  
✅ Use two-component pattern (page + feature)  
✅ Import via path aliases (`@hcworkspace/fabui-design/<domain>/*`)  
✅ Write unit tests with 80%+ coverage  
✅ Follow TypeScript strict mode (no `any`)

### NEVER

❌ Don't inject Store directly (use Facade)  
❌ Don't use old control flow (`*ngIf`, `*ngFor`)  
❌ Don't use `any` type  
❌ Don't put feature code in `apps/fabui-design/src/app/`  
❌ Don't use relative imports across libraries  
❌ Don't use direct Modus imports (use Modus components from `@hcworkspace/fabui-design/ui-components`)  
❌ Don't manually manage subscriptions (use `takeUntilDestroyed()`)  
❌ Don't create single-component routes (use page + feature pattern)  
❌ Don't skip barrel exports in `index.ts`  
❌ Don't skip unit tests

---

## 🏛️ fabui-design Architecture Overview

```
apps/fabui-design/                          # Application shell ONLY
└── src/
    ├── app/
    │   ├── app.component.ts         # Root component
    │   ├── app.routes.ts            # Route definitions
    │   ├── app.config.ts            # App configuration
    │   └── module-configs/          # Module configurations
    └── environments/                # Environment configs

libs/fabui-design/                         # Feature code organized by domain
├── projects/                        # Domain: projects
│   ├── data-access/                 # Services, state, helpers
│   ├── feature/                     # Page components
│   └── model/                       # TypeScript models
│
├── settings/                        # Domain: settings
│   └── feature/                     # Settings page
│
├── viewer-3d/                       # Domain: viewer-3d
│   └── feature/                     # 3D viewer components
│
├── shared/                          # Domain: shared (cross-domain)
│   ├── data-access/                 # Shared services & state
│   ├── feature/                     # Shared feature components
│   └── util/                        # Shared utilities
│
└── ui-components/                   # Modus UI component wrappers

libs/fabui-design/ui-components/     # Modus UI components
libs/fabui-design/shared/feature/   # Shared feature components
```

---

## 📊 State Management Pattern

### Component → Facade → NgRx

```typescript
// ✅ CORRECT: fabui-design pattern
import { DataAccessFacade } from '@hcworkspace/fabui-design/shared/data-access';

@Component({...})
export class MyComponent {
  projects = signal<Project[]>([]);
  loading = signal(false);

  constructor(private facade: DataAccessFacade) {
    // Subscribe to facade observables
    this.facade.projects$
      .pipe(takeUntilDestroyed())
      .subscribe(projects => this.projects.set(projects));

    this.facade.loading$
      .pipe(takeUntilDestroyed())
      .subscribe(loading => this.loading.set(loading));
  }

  ngOnInit(): void {
    // Dispatch via facade method
    this.facade.getProjects();
  }
}
```

```typescript
// ❌ WRONG: Never inject Store
import { Store } from '@ngrx/store';

@Component({...})
export class MyComponent {
  constructor(private store: Store) {} // Don't do this!
}
```

---

## 🎨 Modus Component Pattern

```typescript
// ✅ CORRECT: fabui-design uses Modus components
import { ModusWcButtonComponent, ModusWcBadgeComponent } from '@hcworkspace/fabui-design/ui-components';

@Component({
  selector: 'fabui-my-component',
  standalone: true,
  imports: [CommonModule, ModusWcButtonComponent, ModusWcBadgeComponent],
  // NO CUSTOM_ELEMENTS_SCHEMA needed
  template: `
    <div class="card">
      <modus-wc-button>Click Me</modus-wc-button>
      <modus-wc-badge color="primary">New</modus-wc-badge>
    </div>
  `,
})
export class MyComponent {}
```

---

## 🧪 Testing Pattern

```typescript
// ✅ CORRECT: Test with mocked Facade
describe('MyComponent', () => {
  let component: MyComponent;
  let facade: jasmine.SpyObj<DataAccessFacade>;

  beforeEach(() => {
    const facadeSpy = jasmine.createSpyObj('DataAccessFacade', ['getProjects'], {
      projects$: of([mockProject]),
      loading$: of(false),
      error$: of(null),
    });

    TestBed.configureTestingModule({
      imports: [MyComponent],
      providers: [{ provide: DataAccessFacade, useValue: facadeSpy }],
    });

    facade = TestBed.inject(DataAccessFacade) as jasmine.SpyObj<DataAccessFacade>;
    component = TestBed.createComponent(MyComponent).componentInstance;
  });

  it('should load projects on init', () => {
    component.ngOnInit();
    expect(facade.getProjects).toHaveBeenCalled();
  });
});
```

---

## 🚫 Common Mistakes

| ❌ Don't                                          | ✅ Do                                                                                     |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Put models in `apps/fabui-design/src/app/models/` | Put in `libs/fabui-design/<domain>/model/` or `<domain>/data-access/`                     |
| Inject Store directly                             | Use DataAccessFacade                                                                      |
| Use `*ngIf`, `*ngFor`                             | Use `@if`, `@for`                                                                         |
| Use `any` type                                    | Use proper types                                                                          |
| Use relative imports across libs                  | Use `@hcworkspace/fabui-design/<domain>/*`                                                |
| Forget barrel exports                             | Always export in `index.ts`                                                               |
| Single component for routes                       | Use page + feature components                                                             |
| Manual subscription cleanup                       | Use `takeUntilDestroyed()`                                                                |
| Use direct Modus imports                          | Use Modus components (`ModusWc*Component` from `@hcworkspace/fabui-design/ui-components`) |
| Skip unit tests                                   | Write tests (80%+ coverage)                                                               |

---

## 📖 Additional Resources

### Official Documentation

- [Angular Documentation](https://angular.dev)
- [NgRx Documentation](https://ngrx.io)
- [Modus Web Components](https://modus-web-components.trimble.com/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

### fabui-design Documentation

- `apps/fabui-design/docs/` - Additional documentation

### Workspace Documentation

- `.github/copilot-instructions.md` - AI assistance guidelines
- `.github/instructions/nx.instructions.md` - Nx patterns
- `.github/instructions/security.instructions.md` - Security rules

---

## 💡 Pro Tips

1. **Read Corsa Unified PRD first** - Understand what you're building
2. **Follow fabui-design Architecture** - Code organization is critical
3. **Use the Facade pattern** - Never inject Store directly
4. **Use Modus components** - fabui-design uses `ModusWc*Component` from `@hcworkspace/fabui-design/ui-components`
5. **Use DevExtreme for grids** - Advanced grid functionality
6. **Use signals** - Modern reactive state management
7. **Use `takeUntilDestroyed()`** - Automatic subscription cleanup
8. **Write tests** - 80%+ coverage target
9. **Keep it clean** - Follow SOLID principles
10. **Ask questions** - Better to clarify than assume

---

**Version:** 2.0  
**Last Updated:** December 2025  
**Maintained by:** fabui-design Development Team

---

💡 **Tip:** Use `@rules` in Cursor to reference these guidelines while coding!
