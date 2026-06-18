---
description: >
  Generate Angular code templates for the MEP workspace monorepo. Supports
  component, service, facade, and test snippet types. Only loads the requested
  template — pass the type as the argument.
argument-hint: component | service | facade | test
arguments: [type]
allowed-tools: Read Bash(find . *) Bash(grep *)
disallowed-tools: Bash(npx *) Bash(npm *) Bash(git *)
effort: low
disable-model-invocation: true
---

# Snippet

Generate a code template for the MEP workspace monorepo. Pass the snippet type
as the argument: `component`, `service`, `facade`, or `test`.

Requested type: **$type**

---

## component

Use when creating a new Angular standalone component.

```ts
import { Component, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'mep-{component-name}',
  templateUrl: './{component-name}.component.html',
  styleUrls: ['./{component-name}.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
})
export class {ComponentName}Component {
  // Local signals for component state
  readonly loading = signal(false);

  // Inject services via inject()
  // private readonly myService = inject(MyService);
}
```

```html
<!-- {component-name}.component.html -->
@if (loading()) {
  <div class="loading-state">Loading...</div>
} @else {
  <div class="mep-{component-name}">
    <!-- component content -->
  </div>
}
```

---

## service

Use when creating a new Angular injectable service.

```ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class {Name}Service {
  private readonly http = inject(HttpClient);

  getData(): Observable<{ReturnType}> {
    return this.http.get<{ReturnType}>('/api/{endpoint}');
  }
}
```

---

## facade

Use when creating an NgRx facade (data-access layer).

```ts
import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { {Name}Selectors } from './{name}.selectors';
import { {Name}Actions } from './{name}.actions';
import type { {Name}State } from './{name}.model';

@Injectable({
  providedIn: 'root',
})
export class {Name}Facade {
  private readonly store = inject(Store);

  readonly state$: Observable<{Name}State> = this.store.select({Name}Selectors.getState);
  readonly isLoading$: Observable<boolean> = this.store.select({Name}Selectors.isLoading);

  load(): void {
    this.store.dispatch({Name}Actions.load());
  }
}
```

---

## test

Use when creating a component unit test file.

```ts
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { {ComponentName}Component } from './{component-name}.component';

describe('{ComponentName}Component', () => {
  let component: {ComponentName}Component;
  let fixture: ComponentFixture<{ComponentName}Component>;

  beforeEach(async () => {
    jest.resetAllMocks();

    await TestBed.configureTestingModule({
      imports: [{ComponentName}Component],
    }).compileComponents();

    fixture = TestBed.createComponent({ComponentName}Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('when ...', () => {
    it('should ...', () => {
      // Arrange

      // Act

      // Assert
    });
  });
});
```

---

If `$type` does not match one of the four types above, list the available types
and ask the user to re-run with a valid argument.
