import { Component } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { DevextremeTestDoublesModule, DxiItemTestDoubleComponent } from '@hcworkspace/devextreme-test-doubles';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { cold, hot } from 'jasmine-marbles';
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

  beforeEach(waitForAsync(() => {
     TestBed.configureTestingModule({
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
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateEstimateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('LaborUnits', ()=>{
    it('should show Trimble Labor as an option in Labor Units if NA Mechanical settings', () => {
      const expected = 'Mechanical';
      stateServiceStub.companySettings$ = of(<any>{ region: 'US', industry: expected })
      const fixture = TestBed.createComponent(CreateEstimateComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(component.allowedLaborUnits.length).toBe(2);
      expect(component.allowedLaborUnits).toContain('Trimble Labor');
    });

    it('should show MCAA Labor as an option in Labor Units if NA Mechanical settings', () => {
      const expected = 'Mechanical';
      stateServiceStub.companySettings$ = of(<any>{ region: 'US', industry: expected })
      const fixture = TestBed.createComponent(CreateEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.allowedLaborUnits.length).toBe(2);
      expect(component.allowedLaborUnits).toContain('MCAA Labor');
    });

    it('should not show  UKLabour and CHLabour as labor units options', () => {
      const expected = 'Mechanical';
      stateServiceStub.companySettings$ = of(<any>{ region: 'US', industry: expected })
      const fixture = TestBed.createComponent(CreateEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.allowedLaborUnits.length).toBe(2);
      expect(component.allowedLaborUnits).not.toContain('UKLabour');
      expect(component.allowedLaborUnits).not.toContain('CHLabour');
    });

    it('should show Trimble Labor as an option in Labor Units if NA Electrical settings', () => {
      const expected = 'Electrical';
      stateServiceStub.companySettings$ = of(<any>{ region: 'US', industry: expected })
      const fixture = TestBed.createComponent(CreateEstimateComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(component.industry).toEqual(expected);
      expect(component.allowedLaborUnits.length).toBe(1);
      expect(component.allowedLaborUnits).toContain('Trimble Labor');
    });

    it('should not show MCAA Labor as an option in Labor Units if NA Electrical settings', fakeAsync(async () => {
      const expected = 'Electrical';
      stateServiceStub.companySettings$ = of(<any>{ region: 'US', industry: expected })
      const fixture = TestBed.createComponent(CreateEstimateComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(component.industry).toEqual(expected);
      expect(component.allowedLaborUnits.length).toBe(1);
      expect(component.allowedLaborUnits).not.toContain('MCAA Labor');
    }));


  })
});
