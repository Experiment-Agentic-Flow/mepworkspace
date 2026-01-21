import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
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
import { UiCommonModule, SuggestionSelection, UnitSearchType } from '@hcworkspace/ecui/ui-common';
import { UnitDto } from '@hcworkspace/ecui/shared/units/data-access';
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import { ProjectService } from '@hcworkspace/ecui/shared/projects/data-access';
import { ProjectServiceStub } from 'libs/ecui/shared/projects/feature/src/lib/shared-projects-feature.module.spec';

describe('CreateEstimateComponent', () => {
  let component: CreateEstimateComponent;
  let fixture: ComponentFixture<CreateEstimateComponent>;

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

  it('should create', () => {
    expect(component).toBeDefined();
  });

  it('should have required UI items', () => {
    expect(component.okDisabled).toBeFalsy();
    expect(component.unitLogic.value).toBe('sqft');
  });

  // numeric validation is built into TextInput
  // it('should parse project size properly', () => {
  //   ['1000', '1,234.56', ''].forEach(val => {
  //     component.sizeLogic.setValueDirect(val);
  //     component.validateProjectSizeKey();
  //     expect(component.sizeLogic.errorCode).toBeFalsy();
  //   });

  //   component.sizeLogic.setValueDirect('1a');
  //   component.validateProjectSizeKey();
  //   expect(component.sizeLogic.errorCode).toBeTruthy();

  //   component.consts.projectSize.maxLength = 18;
  //   component.sizeLogic.setValueDirect('565646465465467546457476');
  //   component.validateProjectSizeKey();
  //   expect(component.sizeLogic.errorCode).toBe('fieldMustBeFewerChars');
  // });

  it('should validate name field with validateNameBlur()', () => {
    component.estimates = [];
    component.name.value = '';
    component.name.validateBlur();
    expect(component.name.errorCode).toBeTruthy();
    fixture.detectChanges();

    component.estimates = [
      {
        id: '1',
        name: 'Estimate 1',
        estimatorName: 'Joe Estimator',
        modifiedDate: new Date(2019, 7, 21),
        isDeleted: false,
      } as MEPEstimateDto,
    ];
    component.name.value = 'Estimate 1';
    component.name.validateBlur();
    expect(component.name.errorCode).toBeTruthy();

    component.estimates = [
      {
        id: '1',
        name: 'Estimate 1',
        estimatorName: 'Joe Estimator',
        modifiedDate: new Date(2019, 7, 21),
        isDeleted: false,
      } as MEPEstimateDto,
    ];
    component.name.value = 'test estimate';
    component.sizeLogic.value = 'test estimate size';
    component.name.validateBlur();
    expect(component.name.errorCode).toBeFalsy();
    fixture.detectChanges();

    component.estimates = [];
    component.name.value = 'test';
    component.name.validateBlur();
    expect(component.name.errorCode).toBeFalsy();
    fixture.detectChanges();
  });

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

  it('should handle unit', () => {
    component.unitLogic.value = null;
    component.onUnitEntered();

    const selected = new SuggestionSelection();
    const v = new UnitDto();
    v.code = 'sqft';
    selected.suggestion = new UnitSearchType(v, v.code);
    component.onUnitSelected(selected);

    fixture.detectChanges();
    expect(component.unitLogic.value).toBe('sqft');

    component.unitLogic.value = 'sqftt';
    component.onUnitEntered();
    fixture.detectChanges();
    expect(component.unitLogic.hasError).toBeTruthy();
  });

  it('ngOninit', () => {
    spyOn(TestBed.inject(UnitRepository), 'getUnits').and.returnValue(of([<any>{ unit: 'sqft' }]) as any);
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    component.untitled = 'Estimate';

    const allEstimate = spyOnProperty(estimatesFacade, 'allEstimates$');
    allEstimate.and.returnValue(of([]) as any);
    component.ngOnInit();
    expect(component.estimates.length).toBe(0);
    expect(component.name.value).toBe('Estimate 1');
    expect(document.activeElement.id).toBe('estimate-name');

    allEstimate.and.returnValue(of([{ name: 'Estimate 1' } as MEPEstimateDto]) as any);
    component.ngOnInit();
    expect(component.estimates.length).toBe(1);
    expect(component.name.value).toBe('Estimate 2');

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

  it('should check error with estimatesFacade and negative check for allUnitOfMeasureAndMetadata', () => {
    const estimatesFacade = TestBed.inject(EstimatesFacade);

    const createError = new EstimateError('create', 'estimateAlreadyExists');
    const createErrorSpy = spyOnProperty(estimatesFacade, 'error$').and.returnValue(of(createError) as any);
    component.ngOnInit();
    expect(createErrorSpy).toHaveBeenCalled();
    fixture.detectChanges();
  });

  it('should check negative case error with estimatesFacade', () => {
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    const error = new EstimateError('create', 'test');
    const createErrorSpy = spyOnProperty(estimatesFacade, 'error$').and.returnValue(of(error) as any);
    component.ngOnInit();
    expect(createErrorSpy).toHaveBeenCalled();
  });

  it('ngOnInit error check with estimatesFacade', () => {
    const estimatesFacadeSpy = TestBed.inject(EstimatesFacade);
    const error = new EstimateError('add', 'test');
    const errorSpy = spyOnProperty(estimatesFacadeSpy, 'error$').and.returnValue(of(error) as any);
    component.ngOnInit();
    expect(errorSpy).toHaveBeenCalled();
  });

  it('should create estimate with onOk()', () => {
    const estimateFacade = TestBed.inject(EstimatesFacade);
    const createDto = new CreateMEPEstimateDto('userName', 'name');
    createDto.initPayload(1000, 'sqft');
    const spy = spyOn(estimateFacade, 'createEstimate').and.returnValue(createDto as any);
    component.onOk();
    expect(spy).toHaveBeenCalled();
  });

  it('else part for estimate duplicate name on blur', () => {
    component.estimates = undefined;
    const result = component.name.validateBlur();
    expect(result).toBe(true);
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
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
