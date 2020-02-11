import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from "@angular/material/icon";
import { RouterTestingModule } from '@angular/router/testing';
import { TwineCommonModule } from '@hcworkspace/twine-libraries';
import { TranslocoTestingModule } from "@ngneat/transloco";
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";
import { TestHelper } from "../../../../../twine-libraries/src/test/TestHelper";

import { EstimatesComponent } from './estimates.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('EstimatesComponent', () => {
  let component: EstimatesComponent;
  let fixture: ComponentFixture<EstimatesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, FormsModule, MatIconModule, TwineCommonModule, TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations: [EstimatesComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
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

  // TODO: Others
});