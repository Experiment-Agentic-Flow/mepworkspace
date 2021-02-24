/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Store, StoreModule } from '@ngrx/store';
import { of } from 'rxjs/internal/observable/of';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

import { SolutionDetailsComponent } from './solution-details.component';

const storeMock = {
  pipe() {
    return of({
      solutions: [],
      selectedSolution: null,
      error: null
    });
  },
  dispatch() {}
};

describe('SolutionDetailsComponent', () => {
  let component: SolutionDetailsComponent;
  let fixture: ComponentFixture<SolutionDetailsComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [SolutionDetailsComponent],
      imports: [
        HttpClientTestingModule,
        TranslocoTestingModule,
        StoreModule.forRoot({})
      ],
      providers: [
        {
          provide: Store,
          useValue: storeMock
        },
        {
          provide: TRANSLOCO_CONFIG,
          useValue: {
            prodMode: true,
            missingHandler: { logMissingKey: false }
          }
        }
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(SolutionDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('select solution label', () => {
    component.ngOnInit();
    expect(component.selectSolutionLabel).toBe('selectSolution');
  });

  it('selected solution label', () => {
    component.ngOnInit();
    expect(component.selectedSolutionLabel).toBe('selectedSolution');
  });
});
