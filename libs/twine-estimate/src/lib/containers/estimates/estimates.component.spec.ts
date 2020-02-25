import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from "@angular/material/icon";
import { RouterTestingModule } from '@angular/router/testing';
import { TwineCommonModule } from '@hcworkspace/twine-libraries';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from "@ngneat/transloco";
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";
import { TestHelper } from "../../../../../twine-libraries/src/test/TestHelper";

import { EstimatesComponent } from './estimates.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { EstimateDto } from "apps/twineui/src/app/dto/estimate-dto";
import { TwinePersistConfigService } from 'libs/twine-persist/src/lib/config/services/twine-persist-config.service';

describe('EstimatesComponent', () => {
  let component: EstimatesComponent;
  let fixture: ComponentFixture<EstimatesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, HttpClientTestingModule, FormsModule, MatIconModule, TwineCommonModule, TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations: [EstimatesComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} },
        { provide: TwinePersistConfigService, useValue:
          {
            estimateURI: "https://dev-services.trimbleplatform.ninja/estimates/estimate"
          }
        }
      ]
    });
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimatesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it("should create", () => {
    expect(component).toBeDefined();
  });

  it('should have required UI items', () => {
    const helper = new TestHelper(fixture.debugElement);

    // Must have these
    helper.mustHaveIds(["add-estimateButton"]);

    // Can't have these: Sort arrow w/o estimates
    helper.cantHaveIds(['arror3']);
  });

  it('should handle estimates', () => {
    const helper = new TestHelper(fixture.debugElement);
    component.estimates = [{name: "Estimate 1", estimatorName: "Joe Estimator", modifiedDate: new Date(2019, 7, 21)} as EstimateDto];
    
    fixture.detectChanges();
    helper.mustHaveIds(['arrow3']);

    component.sort('name');
    fixture.detectChanges();

    expect(component.showSortIcon('name')).toBeTruthy();
    helper.mustHaveIds(['arrow1']);
  })
});