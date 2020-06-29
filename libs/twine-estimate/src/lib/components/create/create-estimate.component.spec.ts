import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from "@angular/material/icon";
import { RouterTestingModule } from '@angular/router/testing';
import { TwineCommonModule, SuggestionSelection, UnitSearchType, UnitSearchProvider } from '@hcworkspace/twine-libraries';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, Translation, TranslocoService } from "@ngneat/transloco";
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";
import { of } from 'rxjs';

import { CreateEstimateComponent } from './create-estimate.component';
import { UnitDto } from '@hcworkspace/twine-persist';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { AuthFacade } from '@hcworkspace/persist';
import { MEPEstimateDto, EstimatesFacade, UnitsFacade, EstimateError, TwinePersistConfigService, CreateMEPEstimateDto } from '@hcworkspace/twine-persist';
import { Router } from '@angular/router';

describe('CreateEstimateComponent', () => {
  let component: CreateEstimateComponent;
  let fixture: ComponentFixture<CreateEstimateComponent>;

  beforeEach(async(() => {
    const authFacadeStub = {
      get userName$() { return of(null); }
    };

    const unitServiceStub = <any>{
      get() {
        const sqft = new UnitDto();
        sqft.unit = "sqft";
        return of([sqft]);
      }
    }

    const estimateServiceStub = <any>{
      get() {
        return of([]);
      },
      add(dto: any) { return of(null); }
    }

    const unitsFacadeStub = <any>{
      get allUnitOfMeasureAndMetadata$() { return of(null); },
      loadAllUnitOfMeasureAndMetadata() { },
      clearUnits() { },
    }

    const estimatesFacadeStub = <any>{
      get allEstimates$() { return of(null); },
      get error$() { return of(null); },
      get createdEstimate$() { return of(null); },
      loadAll() { },
      clearEstimatesState() { },
      createEstimate() { }
    }

    TestBed.configureTestingModule({
      imports: [RouterTestingModule, FormsModule, MatIconModule, HttpClientTestingModule, TwineCommonModule, TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations: [CreateEstimateComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: AuthFacade, useFactory: () => authFacadeStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: UnitsFacade, useFactory: () => unitsFacadeStub },
        {
          provide: TwinePersistConfigService, useValue:
          {
            estimateURI: "https://dev-services.trimbleplatform.ninja/estimates/estimate"
          }
        }
      ]
    });
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateEstimateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it("should create", () => {
    expect(component).toBeDefined();
  });

  it('should have required UI items', () => {
    expect(component.okDisabled).toBeFalsy();
    expect(component.unitLogic.value).toBe("sqft");
  });

  it('should parse project size properly', () => {
    ["1000", "1,234.56", ""].forEach(val => {
      component.size.value = val;
      component.validateProjectSizeKey();
      expect(component.size.errorCode).toBeFalsy();
    });

    component.size.value = "1a";
    component.validateProjectSizeKey();
    expect(component.size.errorCode).toBeTruthy();

    component.consts.projectSize.maxLength = 18;
    component.size.value = "565646465465467546457476";
    component.validateProjectSizeKey();
    expect(component.size.errorCode).toBe('fieldMustBeFewerChars');
  });

  it('should validate name field with validateNameBlur()', () => {
    component.estimates = [];
    component.name.value = '';
    component.name.validateBlur();
    expect(component.name.errorCode).toBeTruthy();
    fixture.detectChanges();

    component.estimates = [{ id: "1", name: "Estimate 1", estimatorName: "Joe Estimator", modifiedDate: new Date(2019, 7, 21), isDeleted: false } as MEPEstimateDto];
    component.name.value = "Estimate 1";
    component.name.validateBlur();
    expect(component.name.errorCode).toBeTruthy();

    component.estimates = [{ id: "1", name: "Estimate 1", estimatorName: "Joe Estimator", modifiedDate: new Date(2019, 7, 21), isDeleted: false } as MEPEstimateDto];
    component.name.value = "test estimate";
    component.size.value = "test estimate size";
    component.name.validateBlur();
    expect(component.name.errorCode).toBeFalsy();
    fixture.detectChanges();

    component.estimates = [];
    component.name.value = "test";
    component.name.validateBlur();
    expect(component.name.errorCode).toBeFalsy();
    fixture.detectChanges();
  });

  it("should create estimate with any alphanumeric chars", () => {
    const alphaNumeric = "abcdefghijklmnopqrstuvwxyz0123456789~!@#$%^&*()_+|}{:?><"
    component.name.value = alphaNumeric;
    component.name.validateKey();
    expect(component.name.errorCode).toBeFalsy();
  });

  it("should not create estimate with more than 256 char length", () => {
    const maxLength = 'a'.repeat(MEPEstimateDto.constraints.name.maxLength + 1)
    component.name.value = maxLength;
    component.name.validateKey();
    expect(component.name.errorCode).toBeTruthy();
  });

  it("should create estimate with 256 char length", () => {
    const maxLength = 'a'.repeat(MEPEstimateDto.constraints.name.maxLength)
    component.name.value = maxLength;
    component.name.validateKey();
    expect(component.name.errorCode).toBeFalsy();
  });

  it('should handle unit', () => {
    component.unitLogic.value = null;
    component.onSuggestionEntered("test");

    const selected = new SuggestionSelection();
    const v = new UnitDto();
    v.unit = 'sqft';
    selected.suggestion = new UnitSearchType(v, v.unit);
    component.onSuggestionSelected(selected);

    fixture.detectChanges();
    expect(component.unitLogic.value).toBe('sqft');

    component.unitLogic.value = 'sqftt';
    component.onSuggestionEntered(undefined);
    fixture.detectChanges();
    expect(component.unitLogic.hasError).toBeTruthy();
  });

  it('ngOninit', () => {
    const estimatesFacade = TestBed.get(EstimatesFacade);
    const unitsFacade = TestBed.get(UnitsFacade);
    const translation = TestBed.get(TranslocoService);
    const spyGetElementById = spyOn(document, 'getElementById').withArgs('estimate-name');

    spyOn(translation, 'translate').withArgs('estimates.createEstimate.untitled').and.returnValue('Estimate');

    let allEstimate = spyOnProperty(estimatesFacade, 'allEstimates$');
    allEstimate.and.returnValue(of([]));
    spyGetElementById.and.returnValue(undefined);
    component.ngOnInit();
    expect(component.estimates.length).toBe(0);
    expect(component.name.value).toBe("Estimate 1");
    expect(document.getElementById('estimate-name')).toBeUndefined();

    allEstimate.and.returnValue(of([{ name: "Estimate 1" } as MEPEstimateDto]));
    let element = document.createElement('div');
    spyGetElementById.and.returnValue(element);
    let spyElement = spyOn(element, 'focus');
    component.ngOnInit();
    expect(component.estimates.length).toBe(1);
    expect(component.name.value).toBe("Estimate 2");
    expect(spyElement).toHaveBeenCalled();

    let loadError = new EstimateError('load', 'error');
    let loadErrorSpy = spyOnProperty(estimatesFacade, 'error$').and.returnValue(of(loadError));
    component.ngOnInit();
    fixture.detectChanges();
    expect(loadErrorSpy).toHaveBeenCalled();

    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate');
    let estimate = new MEPEstimateDto();
    estimate.id = "3"
    let createdEstimateSpy = spyOnProperty(estimatesFacade, 'createdEstimate$').and.returnValue(of(estimate.id));
    component.ngOnInit();
    fixture.detectChanges();
    expect(createdEstimateSpy).toHaveBeenCalled();
    expect(component.creating).toBeFalsy();
    expect(routerSpy).toHaveBeenCalled();

    let unit = new UnitDto();
    unit.unit = "sqft";
    let allUnitOfMeasureAndMetadata = [new UnitDto(), unit]
    spyOnProperty(unitsFacade, 'allUnitOfMeasureAndMetadata$').and.returnValue(of(allUnitOfMeasureAndMetadata));
    component.ngOnInit();
    component.onSuggestionEntered('test');
    expect(component.unitLogic.errorCode).toBe('noMatchesFound');
  });

  it('should check error with estimatesFacade and negative check for allUnitOfMeasureAndMetadata', () => {
    const estimatesFacade = TestBed.get(EstimatesFacade);
    const unitsFacade = TestBed.get(UnitsFacade);

    let createError = new EstimateError('create', 'estimateAlreadyExists');
    let createErrorSpy = spyOnProperty(estimatesFacade, 'error$').and.returnValue(of(createError));
    component.ngOnInit();
    expect(createErrorSpy).toHaveBeenCalled();
    fixture.detectChanges();

    let unit = new UnitDto();
    unit.unit = "m";
    let allUnitOfMeasureAndMetadata = [new UnitDto(), unit]
    spyOnProperty(unitsFacade, 'allUnitOfMeasureAndMetadata$').and.returnValue(of(allUnitOfMeasureAndMetadata));
    spyOn(component.unitSearchProvider,'findItem').and.returnValue(undefined);
    component.ngOnInit();
    component.onSuggestionEntered('test');
    expect(component.unitLogic.errorCode).toBe('noMatchesFound');
  });

  it('should check negative case error with estimatesFacade', () => {
    const estimatesFacade = TestBed.get(EstimatesFacade);
    let error = new EstimateError('create', 'test');
    let createErrorSpy = spyOnProperty(estimatesFacade, 'error$').and.returnValue(of(error));
    component.ngOnInit();
    expect(createErrorSpy).toHaveBeenCalled();
  });

  it('ngOnInit error check with estimatesFacade', () => {
    const estimatesFacadeSpy = TestBed.get(EstimatesFacade);
    let error = new EstimateError('add', 'test');
    let errorSpy = spyOnProperty(estimatesFacadeSpy, 'error$').and.returnValue(of(error));
    component.ngOnInit();
    expect(errorSpy).toHaveBeenCalled();
  });

  it('should create estimate with onOk()', () => {
    const estimateFacade = TestBed.get(EstimatesFacade);
    let createDto = new CreateMEPEstimateDto('userName', 'name', 1000, 'sqft')
    const spy = spyOn(estimateFacade, 'createEstimate').and.returnValue(createDto)
    component.onOk();
    expect(spy).toHaveBeenCalled();
  });

  it('else part for estimate duplicate name on blur', () => {
    component.estimates = undefined;
    let result = component.name.validateBlur();
    expect(result).toBe(true);
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
