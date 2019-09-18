import { FormsModule } from '@angular/forms';
import { async, ComponentFixture, TestBed } from "@angular/core/testing";
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from "@angular/router/testing"
import { TestHelper } from "../../../../test/TestHelper"

import { TwineCommonModule } from "../../../common/twine-common.module";
import { TwinePersistConfigService } from 'libs/twine-persist/src/lib/config/services/twine-persist-config.service';
import { LibraryDataVM } from "apps/twineui/src/app/viewModel/librarydata";
import { CostLibrarySettingsComponent } from "./cost-library-settings.component"

describe(CostLibrarySettingsComponent.name, () => {
  let component: CostLibrarySettingsComponent;
  let fixture: ComponentFixture<CostLibrarySettingsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [FormsModule, HttpClientTestingModule, RouterTestingModule, TwineCommonModule],
      // Don't declare TwineCommonModule's components here
      declarations: [
        CostLibrarySettingsComponent
      ],
      providers: [
        { provide: TwinePersistConfigService, useValue: {costLibraryURI:"http://localhost:49792/costlibraries"}}
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CostLibrarySettingsComponent);
    component = fixture.componentInstance;
    component.library = new LibraryDataVM();
    component.library.name = "Test";
    component.library.id = "1";
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it("must have required UI items", () => {
    const helper = new TestHelper(fixture.debugElement);
    helper.mustHaveIds(["name-", "edit-btn", `${component.library.id}-attribute-list`, "toggleOnlineSwitch", "togglePricingSwitch"]);

    expect(helper.getById<HTMLInputElement>("toggleOnlineSwitch").checked).toBeFalsy();

    component.beginEdit();
    fixture.detectChanges();

    expect(document.activeElement).toBeDefined();
    expect(document.activeElement.id).toBe('name-')
  });

  it("can't remane a library to Sample Cost Library", () => {
    component.beginEdit();
    fixture.detectChanges();
    expect(component.name.focused).toBeTruthy();

    component.name.value = "Sample Cost Library";
    expect(component.validateNameBlur()).toBeFalsy();
    expect(component.name.errorCode).toBe("FieldDataError_CostLibraryAlreadyExists");
  });

  it("trims spaces from name", () => {
    component.name.value = "  Sample  ";
    expect(component.validateNameBlur()).toBeTruthy();
    expect(component.name.value).toBe("Sample");
  });
});