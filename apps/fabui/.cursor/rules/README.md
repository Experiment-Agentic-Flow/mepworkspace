# FAB UI Development Rules

> Comprehensive development guidelines for the FAB UI application (Corsa fabrication UI)

---

## 🎯 Quick Navigation

| I Want To... | Go To... |
|-------------|----------|
| **Understand what we're building** | [Corsa PRD](#tier-1-architecture--core-patterns-required-reading) |
| **Learn code organization** | [FAB UI Architecture](#tier-1-architecture--core-patterns-required-reading) |
| **See real examples** | [FAB UI Modern Patterns](#tier-1-architecture--core-patterns-required-reading) |
| **Understand Mike's expectations** | [Mike's Workflow Patterns](#tier-3-quality-standards--mikes-bar) ⭐ |
| **Check before committing** | [Pre-Commit Checklist](./mikes-workflow-patterns.mdc#pre-commit-checklist-mikes-standard) |
| **Fix console.log issues** | [No Console.log](./no-console-log.mdc) |
| **Write better commit messages** | [Commit Conventions](./commit-conventions.mdc) |
| **Use Modus components** | [Modus 2.0 Components](./modus-2.0-components.mdc) |
| **Implement dark mode** | [Dark Mode Requirements](./dark-mode-requirements.mdc) ⭐ |
| **Implement a new feature** | [Creating a New Feature](#creating-a-new-feature) |

---

## 📚 Core Rule Sets (Priority Order)

### 🎯 Tier 1: Architecture & Core Patterns (REQUIRED READING)

1. **[Corsa PRD](./corsa-prd.mdc)** - Product Requirements & Business Context
   - System overview and executive summary
   - Project & ecosystem integration (Trimble Connect, Project Sight)
   - BOM management and model import
   - Fabrication preparation (spooling, work packages)
   - Production planning and workflow management
   - **READ THIS FIRST** to understand what you're building

2. **[Corsa Unified PRD](./corsa-unified-prd.mdc)** - Complete Product Specification
   - Detailed feature specifications
   - User personas and workflows
   - AI and automation capabilities
   - Success metrics

3. **[FAB UI Architecture](./fabui-architecture.mdc)** ⭐ **CRITICAL**
   - Directory structure (apps vs libs)
   - Two-component pattern (page + feature)
   - Data access layer (models, services, NgRx state)
   - Feature layer (components, styles)
   - Import patterns and barrel exports
   - Routing patterns
   - Shared styles and page containers
   - **This defines HOW we organize FAB UI code**

4. **[FAB UI Modern Patterns](./fabui-modern-patterns.mdc)** ⭐ **REQUIRED**
   - NgRx Facade pattern (practical examples)
   - Signal-based reactivity (computed, effect, toSignal)
   - Subscription management with takeUntilDestroyed()
   - Grid state management patterns
   - Complete component architecture
   - Before/after refactoring examples
   - **Real-world patterns from Mike Warden's refactoring**

5. **[NgRx State Management](./ngrx-state-management.mdc)** ⭐ **REQUIRED**
   - Facade pattern (NEVER inject Store directly)
   - Actions (triplet pattern: action, success, failure)
   - Reducers and state shape
   - Effects for side effects
   - Selectors for data access
   - Component usage patterns
   - Testing NgRx components
   - **This is how we manage shared state**

6. **[Modus 2.0 Components](./modus-2.0-components.mdc)** ⭐ **FAB UI ONLY**
   - Component naming: **ModusWc prefix** (ModusWcButton, ModusWcBadge, etc.)
   - HTML tags: **modus-wc- prefix** (`<modus-wc-button>`, `<modus-wc-badge>`, etc.)
   - No CUSTOM_ELEMENTS_SCHEMA required
   - Form inputs, buttons, cards, progress bars
   - **Package:** `@trimble-oss/moduswebcomponents-angular@1.0.0-ng19`
   - **This is Modus 2.0 - FAB UI uses Modus 2.0, not Modus 1.0**

7. **[Dark Mode Requirements](./dark-mode-requirements.mdc)** ⭐ **MANDATORY**
   - All components MUST support dark mode
   - Use theme-aware CSS variables only
   - No hardcoded colors allowed
   - Testing checklist for dark mode
   - Reference examples and patterns
   - **Dark mode is not optional—it's required**

---

### 🛠️ Tier 2: Development Guides

7. **[Angular Patterns](./angular-patterns.mdc)**
   - Standalone components (required)
   - Modern control flow syntax (`@if`, `@for`)
   - Signal-based reactivity
   - Component architecture
   - Template best practices
   - TypeScript strict mode
   - Dependency injection patterns
   - RxJS best practices

9. **[TypeScript Standards](./typescript-standards.mdc)**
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

12. **[Mike's Workflow Patterns](./mikes-workflow-patterns.mdc)** ⭐ **NEW - QUALITY CHECKLIST**
    - **Mike's Golden Rule:** Production safety first
    - Feature flags default to `false` (controlled by Statsig)
    - No console.log in production code
    - Tests must pass before committing
    - Feature flags initialized in constructor
    - Small, focused commits with clear messages
    - Proactive code quality maintenance
    - **Pre-commit checklist for every commit**
    - See also: [No Console.log](./no-console-log.mdc), [Commit Conventions](./commit-conventions.mdc)

13. **[Code Quality](./code-quality.mdc)**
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

14. **[Commit Conventions](./commit-conventions.mdc)**
    - Conventional commit format
    - Good vs bad examples
    - Feature flag commits
    - Breaking changes

15. **[No Console.log](./no-console-log.mdc)**
    - Console.log prohibition details
    - Logger utility usage
    - Pre-commit search commands

16. **[Modus Icons](./modus-icons.mdc)**
    - Available icon names
    - Icon usage patterns
    - Size and color customization

17. **[Dark Mode Requirements](./dark-mode-requirements.mdc)** ⭐ **MANDATORY**
    - All components MUST support dark mode
    - Theme-aware CSS variables only
    - No hardcoded colors allowed
    - Testing checklist and examples
    - **Dark mode is required, not optional**

18. **[Modus Styling Guidelines](./modus-styling-guidelines.mdc)**
    - Color variables and tokens
    - Spacing standards (rem units)
    - Icon implementation rules

19. **[Page Layout Standards](./page-layout-standards.mdc)**
    - Page container patterns
    - Page header standards
    - Responsive breakpoints

20. **[Fixed Header Pattern](./fixed-header-pattern.mdc)**
    - Sticky header implementation
    - Z-index hierarchy
    - Scroll behavior

21. **[Modal Form Alignment Pattern](./modal-form-alignment-pattern.mdc)**
    - Modal form layout
    - Field alignment rules
    - Grid patterns

22. **[Card Design Standards](./card-design-standards.mdc)**
    - Card height standards
    - Card grid layouts
    - Full-width patterns

22. **[File Organization](./file-organization.mdc)**
    - File structure rules
    - Naming conventions

---

### 🚀 Tier 5: Implementation Examples

23. **[Planner Implementation Guide](./planner-implementation-guide.mdc)**
    - Planner feature architecture
    - Drag-and-drop implementation
    - Work package splitting
    - Timeline management

24. **[Enhanced Split Modal Implementation](./enhanced-split-modal-implementation.mdc)**
    - Modal component patterns
    - Split view implementation
    - Form handling in modals

---

### 🧪 Testing Tools

25. **[Chrome DevTools Testing](./chrome-devtools-testing.mdc)**
    - Browser automation for testing
    - Page interaction and navigation
    - Element inspection
    - Network and console monitoring

---

## 🚀 Quick Start Checklist

### For New FAB UI Developers

**Phase 1: Understanding (Day 1)**
- [ ] **Read Corsa PRD** - Understand the product (30 min)
- [ ] **Read FAB UI Architecture** - Understand code organization (20 min)
- [ ] **Read FAB UI Modern Patterns** - See real examples (20 min)
- [ ] **Read NgRx State Management** - Learn state patterns (20 min)
- [ ] **Read Modus 2.0 Components** - Learn UI library (15 min)
- [ ] **Skim Angular Patterns** - Modern Angular practices (10 min)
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
# 1. Create model in data-access
touch libs/fabui/sandbox/data-access/src/lib/models/my-feature.model.ts

# 2. Create service in data-access
touch libs/fabui/sandbox/data-access/src/lib/services/my-feature.service.ts

# 3. Create NgRx state (if shared across components)
mkdir -p libs/fabui/sandbox/data-access/src/lib/+state/my-feature
# Create actions, reducer, effects, selectors, facade

# 4. Export from data-access
# Add exports to libs/fabui/sandbox/data-access/src/index.ts

# 5. Create component folder
mkdir -p libs/fabui/sandbox/feature/src/lib/components/my-feature

# 6. Create components
touch libs/fabui/sandbox/feature/src/lib/components/my-feature/my-feature-page.component.ts
touch libs/fabui/sandbox/feature/src/lib/components/my-feature/my-feature.component.ts
touch libs/fabui/sandbox/feature/src/lib/components/my-feature/my-feature.component.html
touch libs/fabui/sandbox/feature/src/lib/components/my-feature/my-feature.component.scss
touch libs/fabui/sandbox/feature/src/lib/components/my-feature/my-feature.component.spec.ts

# 7. Export from feature
# Add exports to libs/fabui/sandbox/feature/src/index.ts

# 8. Add route
# Update apps/fabui/src/app/app.routes.ts

# 9. Add menu item
# Update apps/fabui/src/app/module-services/navigation-state.service.ts

# 10. Test
npx nx test fabui
npx nx serve fabui
```

### Feature Checklist

- [ ] Model created in `data-access/models/`
- [ ] Service created in `data-access/services/`
- [ ] NgRx state created (actions, reducer, effects, selectors, facade)
- [ ] Exports added to `data-access/src/index.ts`
- [ ] Page component created (route wrapper)
- [ ] Feature component created with `.ts`, `.html`, `.scss`, `.spec.ts`
- [ ] Component uses Modus 2.0 components (`ModusWc*`)
- [ ] Component uses NgRx Facade (never inject Store)
- [ ] Component uses signals for local state
- [ ] Component uses `takeUntilDestroyed()` for subscriptions
- [ ] Exports added to `feature/src/index.ts`
- [ ] Route added to `app.routes.ts`
- [ ] Menu item added to navigation service
- [ ] Unit tests written and passing
- [ ] Linting passes (`npx nx lint fabui`)
- [ ] Code follows FAB UI architecture patterns

---

## 🎯 Key FAB UI Principles

### ALWAYS

✅ Use standalone components  
✅ Use modern control flow (`@if`, `@for`)  
✅ Use signals for local state  
✅ Use Modus 2.0 components (`ModusWc*`)  
✅ Use NgRx Facade pattern (never inject Store)  
✅ Use `takeUntilDestroyed()` for subscriptions  
✅ Place code in `libs/fabui/sandbox/` (not `apps/fabui/src/app/`)  
✅ Use two-component pattern (page + feature)  
✅ Import via path aliases (`@hcworkspace/fabui/sandbox/*`)  
✅ Write unit tests with 80%+ coverage  
✅ Follow TypeScript strict mode (no `any`)  

### NEVER

❌ Don't inject Store directly (use Facade)  
❌ Don't use old control flow (`*ngIf`, `*ngFor`)  
❌ Don't use `any` type  
❌ Don't put feature code in `apps/fabui/src/app/`  
❌ Don't use relative imports across libraries  
❌ Don't use Modus 1.0 components (FAB UI uses Modus 2.0)  
❌ Don't manually manage subscriptions (use `takeUntilDestroyed()`)  
❌ Don't create single-component routes (use page + feature pattern)  
❌ Don't skip barrel exports in `index.ts`  
❌ Don't skip unit tests  

---

## 🏛️ FAB UI Architecture Overview

```
apps/fabui/                          # Application shell ONLY
└── src/
    ├── app/
    │   ├── app.component.ts         # Root component
    │   ├── app.routes.ts            # Route definitions
    │   ├── app.config.ts            # App configuration
    │   └── module-configs/          # Module configurations
    └── environments/                # Environment configs

libs/fabui/sandbox/                 # ALL feature code goes here
├── data-access/                     # Data layer
│   └── src/lib/
│       ├── models/                  # TypeScript models
│       ├── services/                # Services (API, data)
│       └── +state/                  # NgRx state (Facade pattern)
│
└── feature/                         # Presentation layer
    └── src/lib/
        ├── components/              # Feature components
        │   ├── home/
        │   ├── projects/
        │   ├── planner/
        │   └── work-packages/
        └── styles/                  # Shared SCSS
```

---

## 📊 State Management Pattern

### Component → Facade → NgRx

```typescript
// ✅ CORRECT: FAB UI pattern
import { DataAccessFacade } from '@hcworkspace/fabui/shared/data-access';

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

## 🎨 Modus 2.0 Component Pattern

```typescript
// ✅ CORRECT: FAB UI uses Modus 2.0
import { 
  ModusWcButton, 
  ModusWcBadge, 
  ModusWcCard 
} from '@trimble-oss/moduswebcomponents-angular';

@Component({
  selector: 'fabui-my-component',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButton,
    ModusWcBadge,
    ModusWcCard
  ],
  // NO CUSTOM_ELEMENTS_SCHEMA for Modus 2.0
  template: `
    <modus-wc-card>
      <modus-wc-button>Click Me</modus-wc-button>
      <modus-wc-badge color="primary">New</modus-wc-badge>
    </modus-wc-card>
  `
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
    const facadeSpy = jasmine.createSpyObj('DataAccessFacade', 
      ['getProjects'],
      {
        projects$: of([mockProject]),
        loading$: of(false),
        error$: of(null)
      }
    );

    TestBed.configureTestingModule({
      imports: [MyComponent],
      providers: [
        { provide: DataAccessFacade, useValue: facadeSpy }
      ]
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

| ❌ Don't | ✅ Do |
|---|---|
| Put models in `apps/fabui/src/app/models/` | Put in `libs/fabui/sandbox/data-access/src/lib/models/` |
| Inject Store directly | Use DataAccessFacade |
| Use `*ngIf`, `*ngFor` | Use `@if`, `@for` |
| Use `any` type | Use proper types |
| Use relative imports across libs | Use `@hcworkspace/fabui/sandbox/*` |
| Forget barrel exports | Always export in `index.ts` |
| Single component for routes | Use page + feature components |
| Manual subscription cleanup | Use `takeUntilDestroyed()` |
| Use Modus 1.0 | Use Modus 2.0 (`ModusWc*`) |
| Skip unit tests | Write tests (80%+ coverage) |

---

## 📖 Additional Resources

### Official Documentation
- [Angular Documentation](https://angular.dev)
- [NgRx Documentation](https://ngrx.io)
- [Modus Web Components](https://modus-web-components.trimble.com/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

### FAB UI Documentation
- `apps/fabui/INTEGRATION-NOTES.md` - Integration details
- `apps/fabui/TESTING.md` - Testing guide
- `apps/fabui/docs/` - Additional documentation

### Workspace Documentation
- `.github/copilot-instructions.md` - AI assistance guidelines
- `.github/instructions/nx.instructions.md` - Nx patterns
- `.github/instructions/security.instructions.md` - Security rules

---

## 💡 Pro Tips

1. **Read Corsa PRD first** - Understand what you're building
2. **Follow FAB UI Architecture** - Code organization is critical
3. **Use the Facade pattern** - Never inject Store directly
4. **Use Modus 2.0** - FAB UI uses `ModusWc*` components
5. **Use signals** - Modern reactive state management
6. **Use `takeUntilDestroyed()`** - Automatic subscription cleanup
7. **Write tests** - 80%+ coverage target
8. **Keep it clean** - Follow SOLID principles
9. **Ask questions** - Better to clarify than assume

---

**Version:** 1.0  
**Last Updated:** November 2025  
**Maintained by:** FAB UI Development Team

---

💡 **Tip:** Use `@rules` in Cursor to reference these guidelines while coding!

