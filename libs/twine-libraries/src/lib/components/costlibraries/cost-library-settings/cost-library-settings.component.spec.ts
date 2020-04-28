import { FormsModule } from '@angular/forms';
import { async, ComponentFixture, TestBed } from "@angular/core/testing";
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from "@angular/router/testing"
import { TestHelper } from "../../../../test/TestHelper"

import { TwineCommonModule } from "../../../common/twine-common.module";
import { TwinePersistConfigService } from 'libs/twine-persist/src/lib/config/services/twine-persist-config.service';
import { LibraryDataVM } from "apps/twineui/src/app/viewModel/librarydata";
import { CostLibrarySettingsComponent } from "./cost-library-settings.component"
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { Key } from '@grapecity/wijmo';
import { BsSimpleModalComponent } from "../../../common/modals/bs-simple-modal.component"
import { CostCenterVM } from 'apps/twineui/src/app/viewModel/costcenter';
import { of } from 'rxjs';
import { CostCenterService } from 'libs/twine-persist/src/lib/costcenters/services/costcenter.service';

describe(CostLibrarySettingsComponent.name, () => {
  let component: CostLibrarySettingsComponent;
  let fixture: ComponentFixture<CostLibrarySettingsComponent>;

  beforeEach(async(() => {
    
    const costLibraryServiceStub = <any>{
      update(id, patch){ 
        return of([]);
      },
    };

    TestBed.configureTestingModule({
      imports: [FormsModule, HttpClientTestingModule, RouterTestingModule, TwineCommonModule, TranslocoTestingModule, TranslocoLocaleModule.init()],
      // Don't declare TwineCommonModule's components here
      declarations: [
        CostLibrarySettingsComponent
      ],
      providers: [
        { provide: TwinePersistConfigService, useValue: {costLibraryURI:"http://localhost:49792/costlibraries"}},
        { provide: CostCenterService, useFactory: () => costLibraryServiceStub }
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

    /* focus tests are tricky and timing dependent
    component.beginEdit();
    fixture.detectChanges();
    expect(document.activeElement).toBeDefined();
    expect(document.activeElement.id).toBe('name-');
    */
  });

  it("trims spaces from name", () => {
    component.name.value = "  Sample  ";
    expect(component.validateNameBlur()).toBeTruthy();
    expect(component.name.value).toBe("Sample");
  });

  it("On Changing Name",()=>{
    component.name.value = "Sample edited";
    component.changeName();
    expect(component.name.value).toBe("Sample edited");

  });

  it('On Edit',()=>{

    let event = { keyCode: Key.Space, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;

    component.onKeyUpEdit(event);
    expect(component.name.focused).toBeTruthy();
  });

  xit('Should be able to toggle online',()=>{

    component.library=new LibraryDataVM();
    component.library.id='Library 1';
    component.library.isOnline=false;
    let event = { keyCode: Key.Enter, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    const spy = spyOn(component.libraryUpdated, 'emit');
    component.onKeyUpOnline(event);
    fixture.detectChanges();
    expect(spy).toHaveBeenCalled();
  });

  it('Should be able to enable Pricing',()=>{
    let event = { keyCode: Key.Enter, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;

    component.library=new LibraryDataVM();
    component.library.costCenters=new Array<CostCenterVM>();
    for (let i = 1; i < 4; i++) {
      let cc= new CostCenterVM();
      cc.id = '' + i;
      cc.name = "CostCenter" + 'i';
      cc.libraryId = "L" + "i";
      cc.order=i;
      component.library.costCenters.push(cc);
    };
    component.simpleModal=new BsSimpleModalComponent();
    component.onKeyUpPricing(event);
    expect(component.simpleModal.show).toBeTruthy();
  });

  it("can rename cost center", () => {
    const helper = new TestHelper(fixture.debugElement);
    // Default
    expect(component.editingCenterId).toBeUndefined();

    // Add lib and centers
    component.library = new LibraryDataVM();
    component.library.id = "1";
    component.library.costCenters = new Array<CostCenterVM>();

    let cc = new CostCenterVM();
    cc.id = '1';
    cc.name = "East";
    cc.libraryId = component.library.id;
    cc.order = 1;
    component.library.costCenters.push(cc);

    cc = new CostCenterVM();
    cc.id = '2';
    cc.name = "West";
    cc.libraryId = component.library.id;
    cc.order = 2;
    component.library.costCenters.push(cc);

    fixture.detectChanges();

    // Has chips and no editor
    helper.mustHaveIds(["1-costCenter", "2-costCenter"]);
    helper.cantHaveIds(["center-editor"]);

    // Double click 1st center
    component.onDoubleClick(component.library.costCenters[0]);
    expect(component.editingCenterId).toBe(component.library.costCenters[0].id);
    expect(component.centerName.value).toBe(component.library.costCenters[0].name);

    // Can't rename west
    component.centerName.value = "west";
    component.validateCenterRenameBlur();
    expect(component.centerName.errorCode).toBe("costCenterAlreadyExists");

    // Can rename north
    component.centerName.value = "north";
    component.validateCenterRenameBlur();
    expect(component.centerName.hasError).toBeFalsy();

    // Focus it out
    component.centerName.value = "East";
    component.onEditorFocusOut();
    expect(component.editingCenterId).toBeUndefined();
  });
});
