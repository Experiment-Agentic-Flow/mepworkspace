---
agent: 'agent'
tools:
  [
    'search/codebase',
    'nx-mcp-server/*',
    'read/readFile',
    'edit/createFile',
    'search/textSearch',
    'search/fileSearch',
    'search/listDirectory',
    'execute',
  ]
description: 'Generate code snippets and templates for the MEP Workspace monorepo'
argument-hint: 'component | service | test'
---

# GitHub Copilot Prompt Templates

This file contains prompt templates to help GitHub Copilot generate better code for this specific monorepo.

## Angular Component Template

```ts
// Use for creating new Angular standalone components
import { Component, ChangeDetectionStrategy } from '@angular/core';
// Additional imports...

@Component({
  selector: 'mep-{component-name}',
  templateUrl: './{component-name}.component.html',
  styleUrl: './{component-name}.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class {ComponentName}Component {
  // Component logic here
}
```

## Angular Service with NgRx Facade Template

```ts
// Use for creating new Angular services with NgRx facade pattern
import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class {Name}Facade {
  // Selectors
  public readonly state$: Observable<{Name}State> = this.store.select({Name}Selectors.getState);

  constructor(private store: Store) {}

  // Action dispatchers
  public loadData(): void {
    this.store.dispatch({Name}Actions.loadData());
  }
}
```

## Angular Component Template with RxJS Subscription Management Pattern

```ts
// Use for managing RxJS subscriptions in components
import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable } from 'rxjs';

@Component({
  // Component metadata
})
export class MyComponent {
  private readonly destroyRef = inject(DestroyRef);

  // Can be used in constructor or lifecycle hooks with explicit DestroyRef
  ngOnInit(): void {
    this.someObservable$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data) => {
      // Handle data
    });
  }
}
```

## Testing Pattern for Components

> Canonical conventions: `.github/skills/unit-testing/SKILL.md`. Key rules applied below:
> mocks are uninitialized `let` at describe scope; `jest.resetAllMocks()` is the first
> statement in `beforeEach`; mocks are (re)created via `MockService` with minimal defaults;
> `EMPTY` for observables that only need to satisfy a subscription; a deferred
> `createComponent()` lets each test configure mocks before init; children are mocked via
> `ng-mocks`; DOM is queried via `data-testid`, child components via `By.directive`.

```ts
// Use for creating component test files
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';
import { {ComponentName}Component } from './{component-name}.component';
import { {Dependency}Service } from './{dependency}.service';

describe('{ComponentName}Component', () => {
  let component: {ComponentName}Component;
  let fixture: ComponentFixture<{ComponentName}Component>;
  let {dependency}ServiceMock: {Dependency}Service;

  // Deferred creation so each test can configure mocks before the component initializes.
  const createComponent = (): void => {
    fixture = TestBed.createComponent({ComponentName}Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    // Minimal defaults only — never values that an expect(...) asserts against.
    {dependency}ServiceMock = MockService({Dependency}Service, { data$: EMPTY });

    await TestBed.configureTestingModule({
      imports: [{ComponentName}Component],
      providers: [{ provide: {Dependency}Service, useValue: {dependency}ServiceMock }],
    }).compileComponents();
  });

  it('should create when initialized', () => {
    // Arrange & Act
    createComponent();

    // Assert
    expect(component).toBeTruthy();
  });

  it('should render the title when a value is provided', () => {
    // Arrange
    createComponent();

    // Assert
    const el = fixture.debugElement.query(By.css('[data-testid="title"]'));
    expect(el.nativeElement.textContent).toContain('expected');
  });
});
```
