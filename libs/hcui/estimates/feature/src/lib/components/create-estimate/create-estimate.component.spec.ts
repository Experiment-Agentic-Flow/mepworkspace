import { getDebugNode } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { EstimatesFacade, EstimateViewModel, LaborUnits, MeasurementSystem } from '@hcworkspace/hcui/estimates/data-access';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DevExtremeModule, DxPopupComponent } from 'devextreme-angular';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { using } from 'jasmine-test-cases';
import { CreateEstimateComponent } from './create-estimate.component';
import { Currency } from '@hcworkspace/utils-common';

describe('CreateEstimateComponent', () => {
  const stateServiceStub = {
    isUkLicense$: EMPTY,
    isCHLicense$: EMPTY,
    companySettings$: of(<any>{ region: 'US', industry: 'Mechanical' }),
    featureFlagData$: of({ TruEst_Schedule_Items: false }),
  };

  const estimatesFacadeStub = {
    createEstimate() {},
  };

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [CreateEstimateComponent],
        imports: [DevExtremeModule, FormsModule, ReactiveFormsModule, TranslocoTestingModule, NgSelectModule],
        providers: [
          {
            provide: TRANSLOCO_CONFIG,
            useValue: { missingHandler: { logMissingKey: false } },
          },
          { provide: StateService, useFactory: () => stateServiceStub },
          { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        ],
      }).compileComponents();
    })
  );

  it('should create', () => {
    const fixture = TestBed.createComponent(CreateEstimateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe('Labor Units', () => {
    it('should show Trimble Labor as an option in Labor Units if NA Mechanical settings', () => {
      const expected = 'Mechanical';
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.companySettings$ = of(<any>{ region: 'US', industry: expected });
      stateServiceStub.isCHLicense$ = of(false);
      stateServiceStub.isUkLicense$ = of(false);
      const fixture = TestBed.createComponent(CreateEstimateComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(component.allowedLaborUnits.length).toBe(2);
      expect(component.allowedLaborUnits).toContain('Trimble Labor');
    });

    it('should show MCAA Labor as an option in Labor Units if NA Mechanical settings', () => {
      const expected = 'Mechanical';
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.companySettings$ = of(<any>{ region: 'US', industry: expected });
      stateServiceStub.isCHLicense$ = of(false);
      stateServiceStub.isUkLicense$ = of(false);
      const fixture = TestBed.createComponent(CreateEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.allowedLaborUnits.length).toBe(2);
      expect(component.allowedLaborUnits).toContain('MCAA Labor');
    });

    it('should not show  UKLabour and CHLabour as labor units options', () => {
      const expected = 'Mechanical';
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.companySettings$ = of(<any>{ region: 'US', industry: expected });
      stateServiceStub.isCHLicense$ = of(false);
      stateServiceStub.isUkLicense$ = of(false);
      const fixture = TestBed.createComponent(CreateEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.allowedLaborUnits.length).toBe(2);
      expect(component.allowedLaborUnits).not.toContain('UKLabour');
      expect(component.allowedLaborUnits).not.toContain('CHLabour');
    });

    it('should show Trimble Labor as an option in Labor Units if NA Electrical settings', () => {
      const expected = 'Electrical';
      stateServiceStub.companySettings$ = of(<any>{ region: 'US', industry: expected });
      const fixture = TestBed.createComponent(CreateEstimateComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(component.industry).toEqual(expected);
      expect(component.allowedLaborUnits.length).toBe(1);
      expect(component.allowedLaborUnits).toContain('Trimble Labor');
    });

    it('should not show MCAA Labor as an option in Labor Units if NA Electrical settings', fakeAsync(async () => {
      const expected = 'Electrical';
      stateServiceStub.companySettings$ = of(<any>{ region: 'US', industry: expected });
      const fixture = TestBed.createComponent(CreateEstimateComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(component.industry).toEqual(expected);
      expect(component.allowedLaborUnits.length).toBe(1);
      expect(component.allowedLaborUnits).not.toContain('MCAA Labor');
    }));

    it('should not show Labor Units control for UK license', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.isUkLicense$ = of(true);
      stateServiceStub.isCHLicense$ = of(false);
      const fixture = TestBed.createComponent(CreateEstimateComponent);
      const component = fixture.componentInstance;
      component.isPopUpVisible = true;

      fixture.detectChanges();

      const compiled = fixture.debugElement.nativeElement;
      const popupInstance = <DxPopupComponent>getDebugNode(compiled.querySelector('.dx-popup')).componentInstance;
      const content: any = popupInstance.instance.content();
      const element = content.querySelector('#laborUnits');
      expect(element).toBeNull();
    });

    it('should show Labor Units control for US license', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.isUkLicense$ = of(false);
      stateServiceStub.isCHLicense$ = of(false);
      const fixture = TestBed.createComponent(CreateEstimateComponent);
      const component = fixture.componentInstance;
      component.isPopUpVisible = true;

      fixture.detectChanges();

      const compiled = fixture.debugElement.nativeElement;
      const popupInstance = <DxPopupComponent>getDebugNode(compiled.querySelector('.dx-popup')).componentInstance;
      const content: any = popupInstance.instance.content();
      const element = content.querySelector('#laborUnits');
      expect(element).not.toBeNull();
    });
  });

  describe('Measurements Units', () => {
    it('should not show Measurements Units for UK license', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.isUkLicense$ = of(true);
      stateServiceStub.isCHLicense$ = of(false);
      const fixture = TestBed.createComponent(CreateEstimateComponent);
      const component = fixture.componentInstance;
      component.isPopUpVisible = true;

      fixture.detectChanges();

      const compiled = fixture.debugElement.nativeElement;
      const popupInstance = <DxPopupComponent>getDebugNode(compiled.querySelector('.dx-popup')).componentInstance;
      const content: any = popupInstance.instance.content();
      const element = content.querySelector('#imperialUnit');
      expect(element).toBeNull();
    });

    it('should show Measurements Units for US license', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.isUkLicense$ = of(false);
      stateServiceStub.isCHLicense$ = of(false);
      const fixture = TestBed.createComponent(CreateEstimateComponent);
      const component = fixture.componentInstance;
      component.isPopUpVisible = true;

      fixture.detectChanges();

      const compiled = fixture.debugElement.nativeElement;
      const popupInstance = <DxPopupComponent>getDebugNode(compiled.querySelector('.dx-popup')).componentInstance;
      const content: any = popupInstance.instance.content();
      const element = content.querySelector('#UsScale');
      expect(element).not.toBeNull();
    });
  });

  describe('Methods', () => {
    describe('closePopUp', () => {
      it('closePopUp should call closeEstimatePopUp', () => {
        const fixture = TestBed.createComponent(CreateEstimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        spyOn(component.close, 'emit');

        component.closePopUp();

        expect(component.close.emit).toHaveBeenCalledWith(false);
      });

      it('closePopUp should reset the values in the form', () => {
        const fixture = TestBed.createComponent(CreateEstimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.closePopUp();

        expect(component.estimateForm.get('id').value).toBeNull();
        expect(component.estimateForm.get('estimateName').value).toBeNull();
        expect(component.estimateForm.get('estimateId').value).toBeNull();
        expect(component.estimateForm.get('status').value).toBeNull();
        expect(component.estimateForm.get('submitDate').value).toBeNull();
        expect(component.estimateForm.get('laborUnits').value).toBeNull();
        expect(component.estimateForm.get('measurementUnits').value).toBeNull();
      });

      it('closePopUp should set currentStatus to null', () => {
        const fixture = TestBed.createComponent(CreateEstimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.closePopUp();

        expect(component.currentStatus).toBeNull();
      });

      it('closePopUp should set currentLaborUnit to null', () => {
        const fixture = TestBed.createComponent(CreateEstimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.closePopUp();

        expect(component.currentLaborUnit).toBeNull();
      });

      it('closePopUp should set isOnSubmit to false', () => {
        const fixture = TestBed.createComponent(CreateEstimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.isOnSubmit = true;
        component.closePopUp();

        expect(component.isOnSubmit).toBe(false);
      });
    });

    describe('setDefaultValues', () => {
      it('setDefaultValues should set selectedMeasuringUnit to metric for ukLicense', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.isCHLicense$ = of(false);
        stateServiceStub.isUkLicense$ = of(true);
        const fixture = TestBed.createComponent(CreateEstimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const expectedResult = 'MetricScale';

        component.setDefaultValues();

        expect(component.selectedMeasuringUnit).toEqual(expectedResult);
      });

      it('setDefaultValues should set selectedMeasuringUnit to metric for chLicense', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.isCHLicense$ = of(true);
        stateServiceStub.isUkLicense$ = of(false);
        const fixture = TestBed.createComponent(CreateEstimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const expectedResult = 'MetricScale';

        component.setDefaultValues();

        expect(component.selectedMeasuringUnit).toEqual(expectedResult);
      });

      it('setDefaultValues should set selectedMeasuringUnit to imperial when not ukLicense or chLicense', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.isCHLicense$ = of(false);
        stateServiceStub.isUkLicense$ = of(false);
        const fixture = TestBed.createComponent(CreateEstimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const expectedResult = 'UsScale';

        component.setDefaultValues();

        expect(component.selectedMeasuringUnit).toEqual(expectedResult);
      });

      it('setDefaultValues should set currentStatus to default values', () => {
        const fixture = TestBed.createComponent(CreateEstimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.statuses = [
          { type: 'draft', name: 'Draft' },
          { type: 'submited', name: 'Submited' },
        ];
        const expectedResult: { type: string; name: any } = { type: 'draft', name: 'Draft' };
        fixture.detectChanges();

        component.setDefaultValues();

        expect(component.currentStatus).toEqual(expectedResult);
      });

      it('setDefaultValues should set currentLaborUnit to UK labour for ukLicense', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.isCHLicense$ = of(false);
        stateServiceStub.isUkLicense$ = of(true);
        stateServiceStub.companySettings$ = of(<any>{ region: 'UK', industry: 'Mechanical' });
        const fixture = TestBed.createComponent(CreateEstimateComponent);
        const component = fixture.componentInstance;
        const expectedResult = LaborUnits.UKLabour;
        fixture.detectChanges();

        component.setDefaultValues();

        expect(component.currentLaborUnit).toEqual(expectedResult);
      });

      it('setDefaultValues should set currentLaborUnit to CH labour for chLicense', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.isCHLicense$ = of(true);
        stateServiceStub.isUkLicense$ = of(false);
        stateServiceStub.companySettings$ = of(<any>{ region: 'CH', industry: 'Mechanical' });
        const fixture = TestBed.createComponent(CreateEstimateComponent);
        const component = fixture.componentInstance;
        const expectedResult = LaborUnits.CHLabour;
        fixture.detectChanges();

        component.setDefaultValues();

        expect(component.currentLaborUnit).toEqual(expectedResult);
      });

      it('setDefaultValues should set currentLaborUnit to MCAA labour for MechanicalNA', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.isCHLicense$ = of(false);
        stateServiceStub.isUkLicense$ = of(false);
        stateServiceStub.companySettings$ = of(<any>{ region: 'US', industry: 'Mechanical' });
        const fixture = TestBed.createComponent(CreateEstimateComponent);
        const component = fixture.componentInstance;
        const expectedResult = LaborUnits.MCAALabor;
        fixture.detectChanges();

        component.setDefaultValues();

        expect(component.currentLaborUnit).toEqual(expectedResult);
      });

      it('setDefaultValues should set currentLaborUnit to trimble labour when not MechanicalNA', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.isCHLicense$ = of(false);
        stateServiceStub.isUkLicense$ = of(false);
        stateServiceStub.companySettings$ = of(<any>{ region: 'US', industry: 'Electical' });
        const fixture = TestBed.createComponent(CreateEstimateComponent);
        const component = fixture.componentInstance;
        const expectedResult = LaborUnits.TrimbleLabor;
        fixture.detectChanges();

        component.setDefaultValues();

        expect(component.currentLaborUnit).toEqual(expectedResult);
      });
    });

    describe('onShown', () => {
      it('onShown should call setDefaultValues', () => {
        const fixture = TestBed.createComponent(CreateEstimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        const setDefaulValuesSpy = spyOn(component, 'setDefaultValues');
        component.isPopUpVisible = true;
        fixture.detectChanges();

        component.onShown();

        expect(setDefaulValuesSpy).toHaveBeenCalledTimes(1);
      });

      it('onShown should set focus on name field', () => {
        const fixture = TestBed.createComponent(CreateEstimateComponent);
        const component = fixture.componentInstance;
        component.isPopUpVisible = true;
        fixture.detectChanges();

        const compiled = fixture.debugElement.nativeElement;
        const popupInstance = <DxPopupComponent>getDebugNode(compiled.querySelector('.dx-popup')).componentInstance;
        const content: any = popupInstance.instance.content();

        const element = content.querySelector('#estimateName');
        element.focus = jasmine.createSpy('focus');
        fixture.componentInstance.onShown();
        expect(element.focus).toHaveBeenCalled();
      });
    });

    describe('onSubmit', () => {
      it('should set isOnSubmit to true', () => {
        const fixture = TestBed.createComponent(CreateEstimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.isOnSubmit = false;
        component.onSubmit();

        expect(component.isOnSubmit).toBe(true);
      });

      it('should not close the dialog if the form is invalid', () => {
        const fixture = TestBed.createComponent(CreateEstimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        spyOnProperty(component.estimateForm, 'invalid').and.returnValue(true);
        spyOn(component.close, 'emit');

        component.onSubmit();

        expect(component.close.emit).not.toHaveBeenCalledWith(false);
      });

      it('should call createEstimate from EstimatesFacade if the form is valid', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.featureScheduleItems$ = of(false);
        const fixture = TestBed.createComponent(CreateEstimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        component.estimateViewModel = new EstimateViewModel('estimator');
        component.currentStatus = { type: 'draft', name: 'Draft' };

        spyOnProperty(component.estimateForm, 'invalid').and.returnValue(false);
        const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
        const createEstimateSpy = spyOn(estimatesFacade, 'createEstimate');

        component.onSubmit();

        expect(createEstimateSpy).toHaveBeenCalled();
      });

      it('should not call createEstimate from EstimatesFacade if the form is valid and is not a new estimate', () => {
        const fixture = TestBed.createComponent(CreateEstimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        component.estimateViewModel = new EstimateViewModel('estimator');
        component.estimateViewModel.name = "EstimatorName";
        component.currentStatus = { type: 'draft', name: 'Draft' };

        spyOnProperty(component.estimateForm, 'invalid').and.returnValue(false);
        const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
        const createEstimateSpy = spyOn(estimatesFacade, 'createEstimate');

        component.onSubmit();

        expect(createEstimateSpy).not.toHaveBeenCalled();
      });

      it('onSubmit should call mapFormFieldsToViewModel()', () => {
        const fixture = TestBed.createComponent(CreateEstimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        spyOnProperty(component.estimateForm, 'invalid').and.returnValue(false);
        spyOn(component, 'mapFormFieldsToViewModel');

        component.onSubmit();

        expect(component.mapFormFieldsToViewModel).toHaveBeenCalled();
      });
    });

    describe('mapFormFieldsToViewModel', () => {
      it('mapFormFieldsToViewModel should set name fields to estimateViewModel', () => {
        const fixture = TestBed.createComponent(CreateEstimateComponent);
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.isUkLicense$ = of(true);
        stateServiceStub.companySettings$ = of(<any>{ region: 'US', industry: "Mechanical" });
        const component = fixture.componentInstance;

        component.name = 'test_estimate_name';
        component.estimateId = 'test_estimate_id';
        let date: Date = new Date();
        component.dateValue = date;
        component.estimateViewModel = new EstimateViewModel('testUser');

        fixture.detectChanges();

        component.currentStatus = { type: 'draft', name: 'Draft' };
        component.currentLaborUnit = LaborUnits.MCAALabor;

        component.mapFormFieldsToViewModel();

        expect(component.estimateViewModel.name).toEqual('test_estimate_name');
        expect(component.estimateViewModel.estimateid).toEqual('test_estimate_id');
        expect(component.estimateViewModel.laborUnits).toEqual(LaborUnits.MCAALabor);
        expect(component.estimateViewModel.mcaaLaborChosen).toEqual(true);
        expect(component.estimateViewModel.currency).toEqual(Currency.USD);
        expect(component.estimateViewModel.status).toEqual("draft");
        expect(component.estimateViewModel.dueDate).toEqual(date);
        expect(component.estimateViewModel.version).toEqual(2);

        // expect(component.estimateViewModel.industry).toEqual('Mechanical');
        // expect(component.estimateViewModel.region).toEqual('US');
        // expect(component.estimateViewModel.measurementSystem).toEqual(MeasurementSystem.MetricScale);
      });

      it('mapFormFieldsToViewModel should set currency based on laborUnits.CHLabour', () => {
        const fixture = TestBed.createComponent(CreateEstimateComponent);
        const component = fixture.componentInstance;

        component.name = 'test_estimate_name';
        component.estimateViewModel = new EstimateViewModel('testUser');
        fixture.detectChanges();

        component.currentStatus = { type: 'draft', name: 'Draft' };
        component.currentLaborUnit = LaborUnits.CHLabour;

        component.mapFormFieldsToViewModel();

        expect(component.estimateViewModel.laborUnits).toEqual(LaborUnits.CHLabour);
        expect(component.estimateViewModel.currency).toEqual(Currency.CHF);
      });

      it('mapFormFieldsToViewModel should set currency based on laborUnits.TrimbleLabor', () => {
        const fixture = TestBed.createComponent(CreateEstimateComponent);
        const component = fixture.componentInstance;

        component.name = 'test_estimate_name';
        component.estimateViewModel = new EstimateViewModel('testUser');
        fixture.detectChanges();

        component.currentStatus = { type: 'draft', name: 'Draft' };
        component.currentLaborUnit = LaborUnits.TrimbleLabor;

        component.mapFormFieldsToViewModel();

        expect(component.estimateViewModel.laborUnits).toEqual(LaborUnits.TrimbleLabor);
        expect(component.estimateViewModel.currency).toEqual(Currency.USD);
      });

      it('mapFormFieldsToViewModel should set currency based on laborUnits.UKLabour', () => {
        const fixture = TestBed.createComponent(CreateEstimateComponent);
        const component = fixture.componentInstance;

        component.name = 'test_estimate_name';
        component.estimateViewModel = new EstimateViewModel('testUser');
        fixture.detectChanges();

        component.currentStatus = { type: 'draft', name: 'Draft' };
        component.currentLaborUnit = LaborUnits.UKLabour;

        component.mapFormFieldsToViewModel();

        expect(component.estimateViewModel.laborUnits).toEqual(LaborUnits.UKLabour);
        expect(component.estimateViewModel.currency).toEqual(Currency.GBP);
      });
    });

    using
      .cases([''], [' '], [null], [undefined])
      .it(
        'get() estimateName should show warning when estimate name is empty, empty with space, null or undefined and create button/enter is pressed',
        (estimateName) => {
          const fixture = TestBed.createComponent(CreateEstimateComponent);
          const component = fixture.componentInstance;
          fixture.detectChanges();

          component.estimateNameControl.setValue(estimateName);
          component.isOnSubmit = true;

          expect(component.estimateNameControl.errors).toBeDefined();
          expect(component.showWarningForInvalidEstimateName).toBe(true);
        }
      );
    using
      .cases([''], [' '], [null], [undefined])
      .it(
        'get() estimateName should not show warning when estimate name is empty, empty with space, null or undefined and create button/enter is not pressed',
        (estimateName) => {
          const fixture = TestBed.createComponent(CreateEstimateComponent);
          const component = fixture.componentInstance;
          fixture.detectChanges();

          component.estimateNameControl.setValue(estimateName);

          expect(component.estimateNameControl.errors).toBeDefined();
          expect(component.showWarningForInvalidEstimateName).toBeFalsy();
        }
      );

    it('should have whitespace validator on empty name in form control', fakeAsync(() => {
      const fixture = TestBed.createComponent(CreateEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.estimateForm.setValue({
        id: '1',
        estimateId: '123',
        status: null,
        submitDate: null,
        laborUnits: null,
        measurementUnits: null,
        estimateName: '',
      });

      fixture.detectChanges();
      tick();

      const control = component.estimateForm.controls['estimateName'];
      const estimateNameValidator = control.validator(control);
      expect(estimateNameValidator).toEqual({ whitespace: true });
    }));

    it('should have whitespace validator on name in form control', fakeAsync(() => {
      const fixture = TestBed.createComponent(CreateEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.estimateForm.setValue({
        id: '1',
        estimateId: '123',
        status: null,
        submitDate: null,
        laborUnits: null,
        measurementUnits: null,
        estimateName: 'name',
      });

      fixture.detectChanges();
      tick();

      const control = component.estimateForm.controls['estimateName'];
      const estimateNameValidator = control.validator(control);
      expect(estimateNameValidator).toEqual(null);
    }));
  });
});
