import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';

import { CreateEstimateComponent } from './create-estimate.component';

describe('CreateEstimateComponent', () => {
  let component: CreateEstimateComponent;
  let fixture: ComponentFixture<CreateEstimateComponent>;

  const estimateFacadeStub = {
    closeEstimatePopUp() {},
  };

  const stateServiceStub = {
    isUkLicense$: EMPTY,
    isCHLicense$: EMPTY,
    companySettings$: of(<any>{ region: 'US', industry: 'Mechanical' }),
  };

  @Component({ selector: 'dxi-toolbar-item', template: '' })
  class dxiToolbarStub {}

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CreateEstimateComponent, dxiToolbarStub],
      imports: [DevextremeTestDoublesModule, FormsModule, ReactiveFormsModule, TranslocoTestingModule],
      providers: [
        {
          provide: TRANSLOCO_CONFIG,
          useValue: { missingHandler: { logMissingKey: false } },
        },
        { provide: EstimatesFacade, useFactory: () => estimateFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateEstimateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
