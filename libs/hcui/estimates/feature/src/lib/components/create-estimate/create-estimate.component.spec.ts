import { getDebugNode } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { EstimatesFacade, LaborUnits } from '@hcworkspace/hcui/estimates/data-access';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DevExtremeModule, DxPopupComponent } from 'devextreme-angular';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';

import { CreateEstimateComponent } from './create-estimate.component';

describe('CreateEstimateComponent', () => {
  const estimateFacadeStub = {
    closeEstimatePopUp() {},
  };

  const stateServiceStub = {
    isUkLicense$: EMPTY,
    isCHLicense$: EMPTY,
    companySettings$: of(<any>{ region: 'US', industry: 'Mechanical' }),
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
          { provide: EstimatesFacade, useFactory: () => estimateFacadeStub },
          { provide: StateService, useFactory: () => stateServiceStub },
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
      stateServiceStub.companySettings$ = of(<any>{ region: 'US', industry: expected });
      const fixture = TestBed.createComponent(CreateEstimateComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(component.allowedLaborUnits.length).toBe(2);
      expect(component.allowedLaborUnits).toContain('Trimble Labor');
    });

    it('should show MCAA Labor as an option in Labor Units if NA Mechanical settings', () => {
      const expected = 'Mechanical';
      stateServiceStub.companySettings$ = of(<any>{ region: 'US', industry: expected });
      const fixture = TestBed.createComponent(CreateEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.allowedLaborUnits.length).toBe(2);
      expect(component.allowedLaborUnits).toContain('MCAA Labor');
    });

    it('should not show  UKLabour and CHLabour as labor units options', () => {
      const expected = 'Mechanical';
      stateServiceStub.companySettings$ = of(<any>{ region: 'US', industry: expected });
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
      const element = content.querySelector('#imperialUnit');
      expect(element).not.toBeNull();
    });
  });

  describe('Methods', () => {
    describe('closePopUp', () => {
      it('closePopUp should call closeEstimatePopUp', () => {
        const fixture = TestBed.createComponent(CreateEstimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        const closeEstimatePopUpSpy = spyOn(estimateFacadeStub, 'closeEstimatePopUp');

        component.closePopUp();

        expect(closeEstimatePopUpSpy).toHaveBeenCalledTimes(1);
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
    });
    
    describe('setDefaultValues', () => {
      it('setDefaultValues should set selectedMeasuringUnit to default values', () => {
        const fixture = TestBed.createComponent(CreateEstimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const expectedResult = 'imperial';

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

      it('setDefaultValues should set currentLaborUnit to MCAA labour for MechanicalNA', () => {
        stateServiceStub.companySettings$ = of(<any>{ region: 'US', industry: 'Mechanical' });
        const fixture = TestBed.createComponent(CreateEstimateComponent);
        const component = fixture.componentInstance;
        const expectedResult = LaborUnits.MCAALabor;
        fixture.detectChanges();

        component.setDefaultValues();

        expect(component.currentLaborUnit).toEqual(expectedResult);
      });

      it('setDefaultValues should set currentLaborUnit to trimble labour when not MechanicalNA', () => {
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
  });
});
