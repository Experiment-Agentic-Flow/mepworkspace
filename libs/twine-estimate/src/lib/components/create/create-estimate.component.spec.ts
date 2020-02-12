import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from "@angular/material/icon";
import { RouterTestingModule } from '@angular/router/testing';
import { TwineCommonModule } from '@hcworkspace/twine-libraries';
import { TranslocoTestingModule } from "@ngneat/transloco";
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";
import { of } from 'rxjs';

import { TestHelper } from "../../../../../twine-libraries/src/test/TestHelper"
import { UnitService } from 'libs/twine-persist/src/lib/units/service/units.service';
import { CreateEstimateComponent } from './create-estimate.component';
import { UnitDto } from 'apps/twineui/src/app/dto/unit-dto';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('CreateEstimateComponent', () => {
  let component: CreateEstimateComponent;
  let fixture: ComponentFixture<CreateEstimateComponent>;

  beforeEach(async(() => {
    const unitServiceStub = <any>{
      get() { 
        const sqft = new UnitDto();
        sqft.unit = "sqft";
        return of([sqft]); 
      }
    }

    TestBed.configureTestingModule({
      imports: [RouterTestingModule, FormsModule, MatIconModule, HttpClientTestingModule, TwineCommonModule, TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations: [CreateEstimateComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: UnitService, useFactory: () => unitServiceStub }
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
    expect(component.name.value).toBe("Estimate 1");
    expect(component.unitLogic.value).toBe("sqft");

    const helper = new TestHelper(fixture.debugElement);
    // Must have these
    helper.mustHaveIds(["wizard-title", 'estimate-name', 'project-size', 'units-comboButton', "okButton"]);
  });

  it('should parse project size properly', () => {
    const errorId = "project-sizeError";
    const helper = new TestHelper(fixture.debugElement);

    ["1000", "1,234.56"].forEach(val => {
      component.size.value = val;
      fixture.detectChanges();
      helper.cantHaveIds([errorId])
    });
    
    component.size.value = "1a";
    fixture.detectChanges();
    helper.mustHaveIds([errorId])
  });

  it('should reject blank name', () => {
    component.name.value = '';
    fixture.detectChanges();

    const helper = new TestHelper(fixture.debugElement);
    helper.mustHaveIds(['estimate-nameError']);
  });
});