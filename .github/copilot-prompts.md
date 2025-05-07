# GitHub Copilot Prompt Templates

This file contains prompt templates to help GitHub Copilot generate better code for this specific monorepo.

## Angular Component Template

```ts
// Use for creating new Angular standalone components
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
// Additional imports...

@Component({
  selector: 'mep-{component-name}',
  templateUrl: './{component-name}.component.html',
  styleUrls: ['./{component-name}.component.scss'],
  standalone: true,
  imports: [CommonModule],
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

## RxJS Subscription Management Pattern

```ts
// Use for managing RxJS subscriptions in components
import { Component, OnDestroy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable } from 'rxjs';

@Component({
  // Component metadata
})
export class MyComponent implements OnDestroy {
  // Note: takeUntilDestroyed must be used in constructor or initialization methods
  // to have access to the DestroyRef injection context
  constructor() {
    // Subscribe in constructor or initialization methods
    this.someObservable$.pipe(
      takeUntilDestroyed()
    ).subscribe(data => {
      // Handle data
    });
  }
  
  // Alternative initialization with ngOnInit
  ngOnInit(): void {
    this.someObservable$.pipe(
      takeUntilDestroyed()
    ).subscribe(data => {
      // Handle data
    });
  }

  ngOnDestroy(): void {
    // Cleanup resources if needed
  }
}
```

## PowerBI Report Integration Pattern

```ts
// Use for PowerBI report integration
import * as pbi from 'powerbi-client';
import { IPaginatedReportLoadConfiguration, IPaginatedReportParameter } from 'powerbi-models';

// Configuration setup
reportConfiguration: IPaginatedReportLoadConfiguration = {
  type: 'report',
  embedUrl: '',
  tokenType: pbi.models.TokenType.Embed,
  accessToken: '',
  id: '',
  parameterValues: [
    { name: 'Parameter1', value: 'value1' },
    { name: 'Parameter2', value: 'value2' },
  ],
};

// Embedding report
const powerBi = new pbi.service.Service(
  pbi.factories.hpmFactory,
  pbi.factories.wpmpFactory,
  pbi.factories.routerFactory
);

const reportContainer = document.getElementById('reportContainer');
if (reportContainer) {
  powerBi.embed(reportContainer, reportConfiguration);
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
