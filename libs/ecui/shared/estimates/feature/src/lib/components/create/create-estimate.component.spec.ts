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
    fixture = TestBed.createComponent(CreateEstimateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeDefined();
    });
  });

  describe('okDisabled', () => {
    it('should have required UI items', () => {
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
    it('ngOninit', () => {
      spyOn(TestBed.inject(UnitRepository), 'getUnits').and.returnValue(of([unitFt, unitSqft, unitCuft]) as any);
      const estimatesFacade = TestBed.inject(EstimatesFacade);
  
      component.ngOnInit();
      expect(component.name.value).toBe('');

      const loadError = new EstimateError('load', 'error');
      const loadErrorSpy = spyOnProperty(estimatesFacade, 'error$').and.returnValue(of(loadError) as any);
      component.ngOnInit();
      fixture.detectChanges();
      expect(loadErrorSpy).toHaveBeenCalled();

      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');
      const estimate = new MEPEstimateDto();
      estimate.id = '3';
      const createdEstimateSpy = spyOnProperty(estimatesFacade, 'createdEstimate$').and.returnValue(
        of(estimate.id) as any
      );
      component.ngOnInit();
      fixture.detectChanges();
      expect(createdEstimateSpy).toHaveBeenCalled();
      expect(component.creating).toBeFalsy();
      expect(routerSpy).toHaveBeenCalled();
    });

    it('should check error with estimatesFacade and negative check for allUnitOfMeasureAndMetadata', () => { // COVERAGE_ONLY
      const estimatesFacade = TestBed.inject(EstimatesFacade);
  
      const createError = new EstimateError('create', 'estimateAlreadyExists');
      const createErrorSpy = spyOnProperty(estimatesFacade, 'error$').and.returnValue(of(createError) as any);
      component.ngOnInit();
      expect(createErrorSpy).toHaveBeenCalled();
      fixture.detectChanges();
    });

    it('should check negative case error with estimatesFacade', () => { // COVERAGE_ONLY
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      const error = new EstimateError('create', 'test');
      const createErrorSpy = spyOnProperty(estimatesFacade, 'error$').and.returnValue(of(error) as any);
      component.ngOnInit();
      expect(createErrorSpy).toHaveBeenCalled();
    });

    it('ngOnInit error check with estimatesFacade', () => { // COVERAGE_ONLY
      const estimatesFacadeSpy = TestBed.inject(EstimatesFacade);
      const error = new EstimateError('add', 'test');
      const errorSpy = spyOnProperty(estimatesFacadeSpy, 'error$').and.returnValue(of(error) as any);
      component.ngOnInit();
      expect(errorSpy).toHaveBeenCalled();
    });

    it('should display project size and unit', () => {
      spyOnProperty(TestBed.inject(ActivatedRoute), 'params').and.returnValue(of({ projectId: '1' }) as any);
      const psSpy = spyOn(TestBed.inject(ProjectService), 'getById');
  
      psSpy.and.returnValue(of({ id: '1', size: null, unit: null }) as any);
      component.ngOnInit();
      //expect(component.sizeLogic.hasValue).toBeFalsy();
      expect(component.unitLogic.value).toBe('sqft');
  
      psSpy.and.returnValue(of({ id: '1', size: 10000, unit: 'm2' }) as any);
      component.ngOnInit();
      expect(psSpy).toHaveBeenCalled();
      expect(component.sizeLogic.value).toBe('10000');
      expect(component.unitLogic.value).toBe('m2');
  
      // if the user entered their own unit, then don't use the one loaded by the project
      component.unitLogic.dirty = true;
      component.unitLogic.value = 'cuft';
      psSpy.and.returnValue(of({ id: '1', size: 10000, unit: 'm2' }) as any);
      component.ngOnInit();
      expect(psSpy).toHaveBeenCalled();
      expect(component.sizeLogic.value).toBe('10000');
      expect(component.unitLogic.value).toBe('cuft');
    });

  });

  describe('ngOnInit', () => {
    it('should validate entered unit after units are loaded', () => {
      spyOn(TestBed.inject(UnitRepository), 'getUnits').and.returnValue(of([unitFt, unitSqft, unitCuft]) as any);
      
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

  describe('ngAfterViewChecked', () => {
    it('ngAfterViewChecked', fakeAsync(() => {    
      component.ngOnInit();      
      component.ngAfterViewChecked();
      tick();
      expect(document.activeElement.id).toBe('estimate-name');
    }));
  });

  describe('onOk', () => {  
    it('should not create estimate with onOk() ', () => {
      const estimateFacade = TestBed.inject(EstimatesFacade);
      const createDto = new CreateMEPEstimateDto('userName', 'name');
      createDto.initPayload(1000, 'sqft');
      const spy = spyOn(estimateFacade, 'createEstimate').and.returnValue(createDto as any);
      component.onOk();
      expect(spy).toHaveBeenCalledTimes(0);

      spyOn(TestBed.inject(UnitRepository), 'getUnits').and.returnValue(of([unitFt, unitSqft, unitCuft]) as any);
      component.name.setValueDirect('estimate name');

      component.unitLogic.setValueDirect('');
      component.ngOnInit();
      component.onOk();
      expect(spy).toHaveBeenCalledTimes(0);

      component.unitLogic.setValueDirect('sqft');
      component.ngOnInit();
      component.onOk();
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should showSnackbar', () => {
      const snack = TestBed.inject(SnackbarService);  
      const spy = spyOn(snack, 'show');
      component.unitsAreLoaded = false; 
      component.unitLogic.dirty = true;
      component.onOk();
      expect(spy).toHaveBeenCalled();
    });

  });


  describe('onUnitEntered', () => {
    it('should handle unit', () => {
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

      component.unitLogic.value = 'sqftt';
      component.onUnitEntered();
      expect(component.unitLogic.hasError).toBeTruthy();
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
