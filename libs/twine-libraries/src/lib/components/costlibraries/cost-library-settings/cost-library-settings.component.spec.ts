import { FormsModule } from '@angular/forms';
import { async, ComponentFixture, TestBed } from "@angular/core/testing";
import { HttpClientTestingModule } from '@angular/common/http/testing';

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
      imports: [FormsModule, HttpClientTestingModule, TwineCommonModule],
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
    helper.mustHaveIds(["name-header", "edit-btn", `${component.library.id}-attribute-list`, "online-btn"]);
    helper.cantHaveIds(["name-editor"]);

    expect(helper.getById<HTMLInputElement>("online-btn").checked).toBeFalsy();

    component.isEditing = true;
    fixture.detectChanges();

    helper.mustHaveIds(["name-editor"]);
    helper.cantHaveIds(["name-header"]);
  });
});