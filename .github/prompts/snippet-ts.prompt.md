---
agent: 'agent'
tools: ['search/codebase', 'nx-mcp-server/*', 'read/readFile', 'edit/createFile', 'search/textSearch', 'search/fileSearch', 'search/listDirectory', 'execute']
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
  styleUrls: ['./{component-name}.component.scss'],
  standalone: true,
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
    this.someObservable$.pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(data => {
      // Handle data
    });
  }
}
```

## Testing Pattern for Components

```ts
// Use for creating component test files
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { {ComponentName}Component } from './{component-name}.component';
import { provideMockStore } from '@ngrx/store/testing';

describe('{ComponentName}Component', () => {
  let component: {ComponentName}Component;
  let fixture: ComponentFixture<{ComponentName}Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [{ComponentName}Component],
      providers: [provideMockStore({ initialState: {} })],
    }).compileComponents();
    
    fixture = TestBed.createComponent({ComponentName}Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
