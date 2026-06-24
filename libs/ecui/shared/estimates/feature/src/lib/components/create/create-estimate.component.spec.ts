import { waitForAsync, ComponentFixture, TestBed, tick, fakeAsync } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { of } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';

import { CreateEstimateComponent } from './create-estimate.component';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import {
  CreateMEPEstimateDto,
  EstimatesFacade,
  EstimateError,
  MEPEstimateDto,
} from '@hcworkspace/ecui/shared/estimates/data-access';
import { UiCommonModule, SuggestionSelection, UnitSearchType, SnackbarService } from '@hcworkspace/ecui/ui-common';
import { UnitDto, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import { ProjectService } from '@hcworkspace/ecui/shared/projects/data-access';
import { ProjectServiceStub } from 'libs/ecui/shared/projects/feature/src/lib/shared-projects-feature.module.spec';

describe('CreateEstimateComponent', () => {
  let component: CreateEstimateComponent;
  let fixture: ComponentFixture<CreateEstimateComponent>;
  const unitFt = UnitWithCode.createBasic('ft', 'Feet', 'Length', '');
  const unitSqft = UnitWithCode.createBasic('sqft', 'Square Feet', 'Area', '');
  const unitCuft = UnitWithCode.createBasic('cuft', 'Cubic Feet', 'Volume', '');

  beforeEach(
    async() => {
      const mepAuthenticateFacadeStub = {
        get userName$() {
          return of(null);
        },
      };
      const unitRepositoryStub = <any>{
        getUnits: () => {
          return of([]);
        },
        getBaseLengthUnit: () => {
          return "ft";
        },
        getBaseAreaUnit: () => {
          return "sqft";
        },
      };
      const estimatesFacadeStub = <any>{
        get loaded$() {
          return of(true);
        },
        get allEstimates$() {
          return of([]);
        },
        get error$() {
          return of(undefined);
        },
        get createdEstimate$() {
          return of(undefined);
        },
        loadAll() {},
        clearCreatedEstimate() {},
        createEstimate() {},
      };
      const activatedRouteStub = <any>{
        get params() {
          return of({ projectId: undefined });
        },
      };
      const snackBarServiceStub = <any>{
        show() {},
        clearEntry() {},
      };

      await TestBed.configureTestingModule({
        imports: [
          RouterTestingModule,
          FormsModule,
          HttpClientTestingModule,
          UiCommonModule,
          TranslocoTestingModule.forRoot({
            langs: { en: {} },
            translocoConfig: {
              availableLangs: ['en'],
              defaultLang: 'en',
            }
          }),
          TranslocoLocaleModule,
        ],
        declarations: [CreateEstimateComponent],
        providers: [
          { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
          { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
          { provide: UnitRepository, useFactory: () => unitRepositoryStub },
          { provide: ActivatedRoute, useFactory: () => activatedRouteStub },
          { provide: SnackbarService, useFactory: () => snackBarServiceStub },
          ProjectServiceStub.provide(),
          provideZoneChangeDetection()
        ],
      }).compileComponents();
    }
  );

  beforeEach(() => {
    // JSDOM does not implement scrollIntoView
    HTMLElement.prototype.scrollIntoView = jest.fn();
    fixture = TestBed.createComponent(CreateEstimateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    xit('should create', () => { // COVERAGE_ONLY
      expect(component).toBeDefined();
    });
  });

  describe('okDisabled', () => {
    it('should be disabled when name is empty and enabled when a valid name is set', () => {
      expect(component.okDisabled).toBeTruthy();
      expect(component.unitLogic.value).toBe('sqft');
      component.unitLogic.errorCode = '';

      component.name.setValueDirect('estimate 1');

      expect(component.okDisabled).toBeFalsy();
    });
  });

  describe('validateNameBlur', () => {
    it('should validate name field with validateNameBlur()', () => {
      component.name.value = '';
      component.name.validateBlur();
      expect(component.name.errorCode).toBeTruthy();
      expect(component.name.errorCode).toBe('fieldIsRequired');
      fixture.detectChanges();

      component.name.value = 'test estimate';
      component.sizeLogic.value = 'test estimate size';
      component.name.validateBlur();
      expect(component.name.errorCode).toBeFalsy();
      fixture.detectChanges();

      component.name.value = 'test';
      component.name.validateBlur();
      expect(component.name.errorCode).toBeFalsy();

      component.name.value = 'test	withtab';
      component.name.validateBlur();
      expect(component.name.errorCode).toBeTruthy();

      fixture.detectChanges();
    });
  });

  describe('validateNameKey', () => {
    it('should create estimate with any alphanumeric chars', () => {
      const alphaNumeric = 'abcdefghijklmnopqrstuvwxyz0123456789~!@#$%^&*()_+|}{:?><';
      component.name.value = alphaNumeric;
      component.name.validateKey();
      expect(component.name.errorCode).toBeFalsy();
    });

    it('should not create estimate with more than 256 char length', () => {
      const maxLength = 'a'.repeat(MEPEstimateDto.constraints.name.maxLength + 1);
      component.name.value = maxLength;
      component.name.validateKey();
      expect(component.name.errorCode).toBeTruthy();
    });

    it('should create estimate with 256 char length', () => {
      const maxLength = 'a'.repeat(MEPEstimateDto.constraints.name.maxLength);
      component.name.value = maxLength;
      component.name.validateKey();
      expect(component.name.errorCode).toBeFalsy();
    });
  });
  describe('ngOnInit', () => {
    it('should initialize state and handle error and navigation subscriptions', () => {
      jest.spyOn(TestBed.inject(UnitRepository), 'getUnits').mockReturnValue(of([unitFt, unitSqft, unitCuft]) as any);
      const estimatesFacade = TestBed.inject(EstimatesFacade);

      component.ngOnInit();
      expect(component.name.value).toBe('');

      const loadError = new EstimateError('load', 'error');
      const loadErrorSpy = jest.spyOn(estimatesFacade, 'error$', 'get').mockReturnValue(of(loadError) as any);
      component.ngOnInit();
      fixture.detectChanges();
      expect(loadErrorSpy).toHaveBeenCalled();

      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');
      const estimate = new MEPEstimateDto();
      estimate.id = '3';
      const createdEstimateSpy = jest.spyOn(estimatesFacade, 'createdEstimate$', 'get').mockReturnValue(
        of(estimate.id) as any
      );
      component.ngOnInit();
      fixture.detectChanges();
      expect(createdEstimateSpy).toHaveBeenCalled();
      expect(component.creating).toBeFalsy();
      expect(routerSpy).toHaveBeenCalledWith([expect.any(String)]);
    });

    xit('should check error with estimatesFacade and negative check for allUnitOfMeasureAndMetadata', () => { // COVERAGE_ONLY
      const estimatesFacade = TestBed.inject(EstimatesFacade);

      const createError = new EstimateError('create', 'estimateAlreadyExists');
      const createErrorSpy = jest.spyOn(estimatesFacade, 'error$', 'get').mockReturnValue(of(createError) as any);
      component.ngOnInit();
      expect(createErrorSpy).toHaveBeenCalled();
      fixture.detectChanges();
    });

    xit('should check negative case error with estimatesFacade', () => { // COVERAGE_ONLY
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      const error = new EstimateError('create', 'test');
      const createErrorSpy = jest.spyOn(estimatesFacade, 'error$').mockReturnValue(of(error) as any);
      component.ngOnInit();
      expect(createErrorSpy).toHaveBeenCalled();
    });

    xit('ngOnInit error check with estimatesFacade', () => { // COVERAGE_ONLY
      const estimatesFacadeSpy = TestBed.inject(EstimatesFacade);
      const error = new EstimateError('add', 'test');
      const errorSpy = jest.spyOn(estimatesFacadeSpy, 'error$', 'get').mockReturnValue(of(error) as any);
      component.ngOnInit();
      expect(errorSpy).toHaveBeenCalled();
    });

    it('should display project size and unit', () => {
      jest.spyOn(TestBed.inject(ActivatedRoute), 'params', 'get').mockReturnValue(of({ projectId: '1' }) as any);
      const psSpy = jest.spyOn(TestBed.inject(ProjectService), 'getById');

      psSpy.mockReturnValue(of({ id: '1', size: null, unit: null }) as any);
      component.ngOnInit();
      //expect(component.sizeLogic.hasValue).toBeFalsy();
      expect(component.unitLogic.value).toBe('sqft');

      psSpy.mockReturnValue(of({ id: '1', size: 10000, unit: 'm2' }) as any);
      component.ngOnInit();
      expect(psSpy).toHaveBeenCalled();
      expect(component.sizeLogic.value).toBe('10000');
      expect(component.unitLogic.value).toBe('m2');

      // if the user entered their own unit, then don't use the one loaded by the project
      component.unitLogic.dirty = true;
      component.unitLogic.value = 'cuft';
      psSpy.mockReturnValue(of({ id: '1', size: 10000, unit: 'm2' }) as any);
      component.ngOnInit();
      expect(psSpy).toHaveBeenCalled();
      expect(component.sizeLogic.value).toBe('10000');
      expect(component.unitLogic.value).toBe('cuft');
    });

  });

  describe('unit validation on load', () => {
    it('should validate entered unit after units are loaded', () => {
      jest.spyOn(TestBed.inject(UnitRepository), 'getUnits').mockReturnValue(of([unitFt, unitSqft, unitCuft]) as any);

      component.unitLogic.errorCode = '';
      component.unitLogic.setInitialValue('dd');
      component.ngOnInit();
      expect(component.unitLogic.errorCode).toBeTruthy();

      component.unitLogic.errorCode = '';
      component.unitLogic.setInitialValue('sqft');
      component.ngOnInit();
      expect(component.unitLogic.errorCode).toBeFalsy();
    });
  });

  describe('focus management', () => {
    it('should focus the estimate name input after view checked', fakeAsync(() => {
      component.ngOnInit();
      component.ngAfterViewChecked();
      tick();
      expect(document.activeElement.id).toBe('estimate-name');
    }));
  });

  describe('onOk', () => {
    it('should not call createEstimate when form is invalid and should call it when form is valid', () => {
      const estimateFacade = TestBed.inject(EstimatesFacade);
      const createDto = new CreateMEPEstimateDto('userName', 'name');
      createDto.initPayload(1000, 'sqft');
      const spy = jest.spyOn(estimateFacade, 'createEstimate').mockReturnValue(createDto as any);
      component.onOk();
      expect(spy).toHaveBeenCalledTimes(0);

      jest.spyOn(TestBed.inject(UnitRepository), 'getUnits').mockReturnValue(of([unitFt, unitSqft, unitCuft]) as any);
      component.name.setValueDirect('estimate name');

      component.unitLogic.setValueDirect('');
      component.ngOnInit();
      component.onOk();
      expect(spy).toHaveBeenCalledTimes(0);

      component.unitLogic.setValueDirect('sqft');
      component.ngOnInit();
      component.onOk();
      expect(spy).toHaveBeenCalledTimes(1);
      expect(component.creating).toBe(true);
    });

    it('should show snackbar when units are not yet loaded and unit is dirty', () => {
      const snack = TestBed.inject(SnackbarService);
      const spy = jest.spyOn(snack, 'show');
      component.unitsAreLoaded = false;
      component.unitLogic.dirty = true;
      component.onOk();
      expect(spy).toHaveBeenCalled();
    });

  });


  describe('onUnitEntered', () => {
    it('should clear error when no unit value, skip validation when units not loaded, and set error for unknown unit', () => {
      component.unitLogic.value = null;
      component.onUnitEntered();
      expect(component.unitLogic.hasError).toBeFalsy();

      component.unitLogic.value = 'sqft';
      component.unitsAreLoaded = false;
      component.onUnitEntered();
      expect(component.unitLogic.hasError).toBeFalsy();

      component.unitsAreLoaded = true;

      const selected = new SuggestionSelection();
      const v = new UnitDto();
      v.code = 'sqft';
      selected.suggestion = new UnitSearchType(v, v.code);
      component.onUnitSelected(selected);

      expect(component.unitLogic.value).toBe('sqft');
      expect(component.unitLogic.hasError).toBeFalsy();

      component.unitLogic.value = 'sqftt';
      component.onUnitEntered();
      expect(component.unitLogic.hasError).toBeTruthy();
      expect(component.unitLogic.errorCode).toBe('noMatchesFound');
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
