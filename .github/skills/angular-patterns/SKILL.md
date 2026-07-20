---
name: angular-patterns
description: Angular 21+ modern patterns including standalone components, signals, control flow, RxJS best practices, and dependency injection. Use when building components, managing state, implementing reactive patterns, or refactoring legacy code.
---

# Angular 21+ Patterns & Best Practices

Modern Angular development guidance for the MEP workspace.

## Core Patterns at a Glance

| Feature                  | Pattern                        | Example                                                      |
| ------------------------ | ------------------------------ | ------------------------------------------------------------ |
| **Components**           | Standalone by default          | `@Component({ standalone: true, imports: [...] })`           |
| **State (Local)**        | Signals for component state    | `count = signal(0);`                                         |
| **State (Global)**       | NgRx for shared state          | Store, selectors, effects, actions, facade                   |
| **Forms**                | Fully typed reactive forms     | `FormControl<string>()` with `FormGroup<...>`                |
| **Reactive Programming** | RxJS with `takeUntilDestroyed` | `.pipe(takeUntilDestroyed(this.destroyRef))`                 |
| **Dependency Injection** | `inject()` function            | `private http = inject(HttpClient);`                         |
| **Control Flow**         | Built-in directives            | `@if`, `@for`, `@switch`, `@defer` (never `*ngIf`, `*ngFor`) |
| **Component Inputs**     | Required inputs for mandatory  | `@Input({ required: true }) id: string;`                     |
| **Optimization**         | Defer blocks for lazy loading  | `@defer (when condition) { <SkeletonComponent /> }`          |
| **Routing**              | Lazy loading + standalone      | Routes with `loadComponent` / `loadChildren`                 |
| **Change Detection**     | OnPush for performance         | `changeDetection: ChangeDetectionStrategy.OnPush`            |

## Standalone Components

**Always use standalone components** unless maintaining legacy code for backwards compatibility.

```typescript
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'mep-card',
  template: `
    <div class="card">
      <h2>{{ title }}</h2>
      <ng-content></ng-content>
    </div>
  `,
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CardComponent {
  @Input({ required: true }) title: string;
}
```

## Signals & Reactive State

Use **signals** for component-local state; **NgRx** for global shared state.

### Local State with Signals

```typescript
import { Component, signal, computed } from '@angular/core';

@Component({
  selector: 'mep-counter',
  template: `
    <button (click)="increment()">Count: {{ count() }}</button>
    <p>Doubled: {{ doubled() }}</p>
  `,
  standalone: true,
})
export class CounterComponent {
  count = signal(0);
  doubled = computed(() => this.count() * 2);

  increment() {
    this.count.update((v) => v + 1);
  }
}
```

### Global State with NgRx

Use NgRx for shared, app-wide state:

- **Actions**: Define events that trigger state changes
- **Api**: Facade wrapper exposing component methods outside this lib
- **Store**: Centralized state container
- **Selectors**: Typed, memoized queries
- **Effects**: Handle side effects (API calls, navigation)
- **Reducers**: Pure state transitions
- **Facade**: Encapsulates store interactions for components inside this lib

```typescript
// In data-access lib
export const selectEstimates$ = store.select(EstimateSelectors.selectAll);

// In feature component
constructor(private facade: EstimateFacade) {}
estimates$ = this.facade.estimates$;
```

## Control Flow (Modern Syntax)

**CRITICAL**: Use `@if`, `@for`, `@switch`, `@defer`. Never use `*ngIf`, `*ngFor`, `*ngSwitch*` in new code.

### @if / @else

```typescript
// ✅ Good
<div>
  @if (isLoading()) {
    <app-spinner />
  } @else if (error()) {
    <p>Error: {{ error() }}</p>
  } @else {
    <app-content [data]="data()" />
  }
</div>

// ❌ Bad - Legacy
<div *ngIf="isLoading()">...</div>
```

### @for with Tracking

```typescript
// ✅ Good - explicit track
<ul>
  @for (item of items(); track item.id) {
    <li>{{ item.name }}</li>
  }
</ul>

// ❌ Bad - missing track
<ul>
  <li *ngFor="let item of items">{{ item.name }}</li>
</ul>
```

**Tracking Best Practices**:

- Always provide explicit `track`
- Prefer `track item.id` (stable identifier)
- Avoid `track i` for mutable lists (causes DOM misalignment)
- For dynamic lists, use `track` that survives mutations

### @switch for Conditionals

```typescript
<div>
  @switch (status()) {
    @case ('loading') {
      <app-spinner />
    }
    @case ('error') {
      <p>Failed to load</p>
    }
    @default {
      <app-content />
    }
  }
</div>
```

### @defer for Lazy Loading

```typescript
<div>
  @defer (when isNearViewport) {
    <app-heavy-component />
  } @placeholder {
    <app-skeleton />
  } @loading (after 500ms; minimum 1s) {
    <p>Loading...</p>
  } @error {
    <p>Failed to load</p>
  }
</div>
```

## RxJS Best Practices

### Unsubscribe Pattern: `takeUntilDestroyed`

```typescript
import { DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({...})
export class MyComponent {
  private destroyRef = inject(DestroyRef);

  ngOnInit() {
    this.data$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(data => this.handleData(data));
  }
}
```

**Never use manual unsubscribe:**

```typescript
// ❌ Bad - prone to leaks
this.subscription = this.data$.subscribe(...);
ngOnDestroy() { this.subscription.unsubscribe(); }

// ✅ Good - automatic cleanup
.pipe(takeUntilDestroyed(this.destroyRef))
```

### Prefer Signals in Templates

```typescript
// ✅ Good - signals in template (no subscription needed)
items = signal<Item[]>([]);
items$: Observable<Item[]>; // Rarely needed

// In template
<ul>
  @for (item of items(); track item.id) {
    <li>{{ item.name }}</li>
  }
</ul>

// Only use async pipe for observables when necessary
<div>{{ data$ | async }}</div>
```

### Flatten Nested Observables

```typescript
// ❌ Bad - nested subscribe (pyramid of doom)
this.service.getA().subscribe((a) => {
  this.service.getB(a.id).subscribe((b) => {
    // Handle b
  });
});

// ✅ Good - flatten with operators
this.a$
  .pipe(
    switchMap((a) => this.service.getB(a.id)),
    takeUntilDestroyed(this.destroyRef)
  )
  .subscribe((b) => {
    /* Handle b */
  });

// ✅ Better - use async pipe or signal
items$ = this.a$.pipe(switchMap((a) => this.service.getB(a.id)));
```

### Operator Ordering

Apply operators in this order for clarity and performance:

```typescript
data$
  .pipe(
    // 1. Filter early
    filter((item) => item.active),
    // 2. Transform
    map((item) => ({ ...item, name: item.name.toUpperCase() })),
    // 3. Flatten async calls
    switchMap((item) => this.api.enrich(item)),
    // 4. Share results
    shareReplay(1),
    // 5. Cleanup
    takeUntilDestroyed(this.destroyRef)
  )
  .subscribe((result) => this.handleResult(result));
```

## Dependency Injection

Prefer `inject()` over constructor injection in most cases.

```typescript
// ✅ Good - inject() is cleaner and supports tree-shaking
@Component({...})
export class MyComponent {
  private http = inject(HttpClient);
  private route = inject(ActivatedRoute);
  private notificationService = inject(NotificationService);
}

// Constructor injection still valid for complex scenarios
constructor(
  private http: HttpClient,
  private readonly config: AppConfig
) {}
```

## Forms: Fully Typed Reactive Forms

Use typed form groups and controls to prevent runtime errors.

```typescript
import { FormGroup, FormControl, Validators } from '@angular/forms';

interface EstimateForm {
  name: FormControl<string>;
  quantity: FormControl<number>;
  unitPrice: FormControl<number>;
}

@Component({...})
export class EstimateComponent {
  form = new FormGroup<EstimateForm>({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    quantity: new FormControl(0, { nonNullable: true, validators: [Validators.min(1)] }),
    unitPrice: new FormControl(0, { nonNullable: true }),
  });

  onSubmit() {
    if (this.form.valid) {
      const estimate = this.form.getRawValue(); // Type-safe!
      this.save(estimate);
    }
  }
}
```

## Smart vs Dumb Components

**Feature libraries** contain **smart (container) components**:

- Manage state, fetch data
- Handle business logic
- Orchestrate child components
- Inject services

**UI libraries** contain **dumb (presentational) components**:

- Receive data via `@Input`
- Emit events via `@Output`
- No service dependencies
- Fully reusable across domains

```typescript
// ✅ Smart - in feature/ lib
@Component({
  selector: 'mep-estimate-list',
  template: `@for (e of estimates$ | async; track e.id) {
    <mep-estimate-card [estimate]="e" />
  }`,
})
export class EstimateListComponent {
  constructor(private facade: EstimateFacade) {}
  estimates$ = this.facade.estimates$;
}

// ✅ Dumb - in ui/ lib
@Component({
  selector: 'mep-estimate-card',
  template: `<div>{{ estimate.name }}</div>`,
})
export class EstimateCardComponent {
  @Input({ required: true }) estimate: Estimate;
}
```

## Styling & Theming

**Goal**: Keep styling consistent, token-driven, and scoped to avoid cross-app bleed.

- **Global styles live in app `styles.scss` only** (resets, typography, theme tokens, and vendor overrides).
- **Prefer theme tokens over raw values** for colors, spacing, and typography; literals are allowed only for vendor overrides or documented exceptions.
- **Scope vendor overrides tightly** to the vendor namespace (DevExtreme, Bootstrap, NgSelect) and avoid broad selectors.
- **Minimize global element selectors**; only `html`, `body`, and base `input`/`button` typography belong at the global level.
- **Use Sass modules** (`@use`/`@forward`) for shared styles instead of `@import` in new code.
- **Avoid `!important`** unless required for third-party overrides; add a short comment when used.
- **One component = one SCSS file**, and reusable patterns belong in shared UI libs, not copy-pasted across apps.

## Performance Optimization Checklist

- ✅ Use `ChangeDetectionStrategy.OnPush` on all components
- ✅ Provide explicit `track` in all `@for` loops
- ✅ Use `@defer` for large lists or heavy components
- ✅ Avoid heavy computations in templates; use `computed()` signals
- ✅ Use `shareReplay()` for multicast observables
- ✅ Lazy-load routes and components with `loadComponent`
- ✅ Avoid `ngIf` + `ngFor` on same element; use `@if &lt;container>` instead
- ✅ Profile with Chrome DevTools Performance tab; flag (red) sync tasks &gt; 50ms

## Common Anti-Patterns

| Anti-Pattern                  | Why It's Bad                                  | Fix                                                       |
| ----------------------------- | --------------------------------------------- | --------------------------------------------------------- |
| Unmanaged subscriptions       | Memory leaks                                  | Use `takeUntilDestroyed()`                                |
| Multiple `async` pipes        | Multiple subscriptions & inefficient          | Use signals or single `async` with `shareReplay`          |
| Hard-coded DOM in component   | Reduces reusability                           | Move to dumb component in ui/ lib                         |
| Service in template           | Testability issues, change detection triggers | Use signals or observables with `async` pipe              |
| Nested `subscribe()`          | Callback hell, harder to reason about         | Use `switchMap`, `mergeMap`, or signal-based flow         |
| Required inputs with defaults | Contradictory                                 | Either make optional with default, or require with @Input |
