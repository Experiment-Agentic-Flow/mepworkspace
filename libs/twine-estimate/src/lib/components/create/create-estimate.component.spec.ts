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
import { EstimateDto } from "apps/twineui/src/app/dto/estimate-dto";
import { UnitDto } from 'apps/twineui/src/app/dto/unit-dto';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { TwinePersistConfigService } from 'libs/twine-persist/src/lib/config/services/twine-persist-config.service';
import { AuthFacade } from '@hcworkspace/persist';
import { UnitSearchType, SuggestionSelection } from 'libs/twine-libraries/src/lib/common/autoComplete/SearchProviders';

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
      add(dto: any) { return of(null);}
    }

    TestBed.configureTestingModule({
      imports: [RouterTestingModule, FormsModule, MatIconModule, HttpClientTestingModule, TwineCommonModule, TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations: [CreateEstimateComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} },
        { provide: AuthFacade, useFactory: () => authFacadeStub },
        { provide: UnitService, useFactory: () => unitServiceStub },
        { provide: EstimateService, useFactory: () => estimateServiceStub },
        { provide: TwinePersistConfigService, useValue:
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
    component.testing = true;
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
    ["1000", "1,234.56"].forEach(val => {
      component.size.value = val;
      component.validateProjectSizeKey();
      expect(component.size.errorCode).toBeFalsy();
    });
    
    component.size.value = "1a";
    component.validateProjectSizeKey();
    expect(component.size.errorCode).toBeTruthy();
  });

  it('should reject blank name', () => {
    component.name.value = '';
    component.validateNameBlur();
    expect(component.name.errorCode).toBeTruthy();
  });

  it('should reject duplicate name', () => {
    component.init("Estimate", [{name: "Estimate 1"} as EstimateDto], []);
    component.name.value = 'Estimate 1';
    component.validateNameBlur();
    expect(component.name.errorCode).toBeTruthy();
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

  it('can create estimate', () => {
    const stub = TestBed.get(EstimateService);
    const svc = spyOn(stub, 'add').and.returnValue(of({id: "12345"}));
    
    component.init("Estimate", [{name: "Estimate 1"} as EstimateDto], []);

    component.onOk();
    fixture.detectChanges();
    expect(svc).toHaveBeenCalled();
    expect(component.name.hasError).toBeFalsy();
    expect(component.name.value).toBe("Estimate 2");
  });
});