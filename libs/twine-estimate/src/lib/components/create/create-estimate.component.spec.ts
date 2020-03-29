import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from "@angular/material/icon";
import { RouterTestingModule } from '@angular/router/testing';
import { TwineCommonModule } from '@hcworkspace/twine-libraries';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from "@ngneat/transloco";
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";
import { of } from 'rxjs';

import { TestHelper } from "../../../../../twine-libraries/src/test/TestHelper"
import { UnitService } from 'libs/twine-persist/src/lib/units/service/units.service';
import { EstimateService } from 'libs/twine-persist/src/lib/estimates/services/estimate.service';
import { CreateEstimateComponent } from './create-estimate.component';
import { EstimateDto, CreateEstimateDto } from "apps/twineui/src/app/dto/estimate";
import { UnitDto } from 'apps/twineui/src/app/dto/unit-dto';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { TwinePersistConfigService } from 'libs/twine-persist/src/lib/config/services/twine-persist-config.service';
import { AuthFacade } from '@hcworkspace/persist';
import { UnitSearchType, SuggestionSelection, UnitSearchProvider } from 'libs/twine-libraries/src/lib/common/autoComplete/SearchProviders';
import { EstimatesFacade } from 'libs/twine-persist/src/lib/+state/estimates/estimates.facade';
import { UnitsFacade } from '@hcworkspace/twine-persist';
import { EstimateError } from 'libs/twine-persist/src/lib/+state/estimates/estimates.reducer';
import { Router } from '@angular/router';

//TODO: VJ Changed service calls to ngrx state management methodology.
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
      get allUnits$() { return of(null); },
      loadAllUnits() { },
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
        { provide: EstimateService, useFactory: () => estimateServiceStub },
        { provide: UnitService, useFactory: () => unitServiceStub },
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
    // TODO: Mock translate?
    //expect(component.name.value).toBe("Estimate 1");
    expect(component.unitLogic.value).toBe("sqft");

    const helper = new TestHelper(fixture.debugElement);
    // Must have these
    helper.mustHaveIds(["wizard-title", 'estimate-name', 'project-size', 'units-comboButton', "okButton"]);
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
    component.validateNameBlur();
    expect(component.name.errorCode).toBeTruthy();
    fixture.detectChanges();

    component.estimates = [{ id: "1", name: "Estimate 1", estimatorName: "Joe Estimator", modifiedDate: new Date(2019, 7, 21), isDeleted: false } as EstimateDto];
    component.name.value = "Estimate 1";
    component.validateNameBlur();
    expect(component.name.errorCode).toBeTruthy();

    component.estimates = [{ id: "1", name: "Estimate 1", estimatorName: "Joe Estimator", modifiedDate: new Date(2019, 7, 21), isDeleted: false } as EstimateDto];
    component.name.value = "test estimate";
    component.size.value = "test estimate size";
    component.validateNameBlur();
    expect(component.name.errorCode).toBeFalsy();
    fixture.detectChanges();

    component.estimates = [];
    component.name.value = "test";
    component.validateNameBlur();
    expect(component.name.errorCode).toBeFalsy();
    fixture.detectChanges();
  });

  it("should create estimate with any alphanumeric chars", () => {
    const alphaNumeric = "abcdefghijklmnopqrstuvwxyz0123456789~!@#$%^&*()_+|}{:?><"
    component.name.value = alphaNumeric;
    component.validateNameKey();
    expect(component.name.errorCode).toBeFalsy();
  });

  it("should not create estimate with more than 256 char length", () => {
    const maxLength = 'a'.repeat(EstimateDto.constraints.name.maxLength + 1)
    component.name.value = maxLength;
    component.validateNameKey();
    expect(component.name.errorCode).toBeTruthy();
  });

  it("should create estimate with 256 char length", () => {
    const maxLength = 'a'.repeat(EstimateDto.constraints.name.maxLength)
    component.name.value = maxLength;
    component.validateNameKey();
    expect(component.name.errorCode).toBeFalsy();
  });

  it('should handle unit', () => {
    component.unitLogic.value = null;
    component.onSuggestionEntered("test");
    fixture.detectChanges();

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

    component.estimates = [];
    let allEstimatesSpy = spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of(component.estimates));
    component.ngOnInit();

    component.untitled = "Estimate 1";
    component.estimates = [{ id: "1", name: "Estimate 1", estimatorName: "Joe Estimator", modifiedDate: new Date(2019, 7, 21), isDeleted: false } as EstimateDto];
    component.ngOnInit();
    expect(allEstimatesSpy).toHaveBeenCalled();

    let loadError = new EstimateError('load', 'error');
    let loadErrorSpy = spyOnProperty(estimatesFacade, 'error$').and.returnValue(of(loadError));
    component.ngOnInit();
    fixture.detectChanges();
    expect(loadErrorSpy).toHaveBeenCalled();

    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate');
    let estimate = new EstimateDto();
    estimate.id = "3"
    let createdEstimateSpy = spyOnProperty(estimatesFacade, 'createdEstimate$').and.returnValue(of(estimate.id));
    component.ngOnInit();
    fixture.detectChanges();
    expect(createdEstimateSpy).toHaveBeenCalled();
    expect(component.creating).toBeFalsy();
    expect(routerSpy).toHaveBeenCalled();

    let unit = new UnitDto();
    unit.unit = "sqft";
    let allUnits = [new UnitDto(), unit]
    let allUnitsSpy = spyOnProperty(unitsFacade, 'allUnits$').and.returnValue(of(allUnits));
    component.unitSearchProvider = new UnitSearchProvider();
    component.unitSearchProvider.reloadSuggestions();
    component.ngOnInit();
    expect(allUnitsSpy).toHaveBeenCalled();
  });

  it('should check error with estimatesFacade and negative check for allUnits', () => {
    const estimatesFacade = TestBed.get(EstimatesFacade);
    const unitsFacade = TestBed.get(UnitsFacade);

    let createError = new EstimateError('create', 'estimateAlreadyExists');
    let createErrorSpy = spyOnProperty(estimatesFacade, 'error$').and.returnValue(of(createError));
    component.ngOnInit();
    expect(createErrorSpy).toHaveBeenCalled();
    fixture.detectChanges();

    let unit = new UnitDto();
    unit.unit = "m";
    let allUnits = [new UnitDto(), unit]
    let allUnitsSpy = spyOnProperty(unitsFacade, 'allUnits$').and.returnValue(of(allUnits));
    component.unitSearchProvider = new UnitSearchProvider();
    component.unitSearchProvider.reloadSuggestions();
    component.ngOnInit();
    expect(allUnitsSpy).toHaveBeenCalled();
  });

  it('should check negative case error with estimatesFacade', () => {
    const estimatesFacade = TestBed.get(EstimatesFacade);
    let error = new EstimateError('create', 'test');
    let createErrorSpy = spyOnProperty(estimatesFacade, 'error$').and.returnValue(of(error));
    component.ngOnInit();
    expect(createErrorSpy).toHaveBeenCalled();
    fixture.detectChanges();
  });

  it('ngOnInit error check with estimatesFacade', () => {
    const estimatesFacadeSpy = TestBed.get(EstimatesFacade);
    let error = new EstimateError('add', 'test');
    let errorSpy = spyOnProperty(estimatesFacadeSpy, 'error$').and.returnValue(of(error));
    component.ngOnInit();
    expect(errorSpy).toHaveBeenCalled();
    fixture.detectChanges();
  });

  it('should create estimate with onOk()', () => {
    const estimateFacade = TestBed.get(EstimatesFacade);
    let createDto = new CreateEstimateDto('userName', 'name', 'size', 'sqft')
    const spy = spyOn(estimateFacade, 'createEstimate').and.returnValue(createDto)
    component.onOk();
    expect(spy).toHaveBeenCalled();
  });

  it('else part for estimate duplicate name on blur', () => {
    component.estimates = undefined;
    component.validateNameBlur();
    expect(component.validateNameBlur()).toBe(true);
  });

});
