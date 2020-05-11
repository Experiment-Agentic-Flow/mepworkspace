import { FormsModule } from '@angular/forms';
import { async, ComponentFixture, TestBed } from "@angular/core/testing";
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from "@angular/router/testing"
import { TestHelper } from "../../../../test/TestHelper"

import { TwineCommonModule } from "../../../common/twine-common.module";
import { TwinePersistConfigService } from 'libs/twine-persist/src/lib/config/services/twine-persist-config.service';
import { LibraryData as LibraryDataVM } from "libs/twine-libraries/src/lib/models/viewmodel/librarydata";
import { CostLibrarySettingsComponent } from "./cost-library-settings.component"
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { Key } from '@grapecity/wijmo';
import { BsSimpleModalComponent } from "../../../common/modals/bs-simple-modal.component"
import { CostCenter as CostCenterVM } from 'libs/twine-libraries/src/lib/models/viewmodel/costcenter';
import { of } from 'rxjs';
import { CostCenterService } from 'libs/twine-persist/src/lib/costcenters/services/costcenter.service';
import { CostLibraryService } from 'libs/twine-persist/src/lib/costlibraries/services/costlibrary.service';
import { SimpleChange } from '@angular/core';
import { TextInputLogic } from '../../../common/textinput/TextInputLogic';
import { WbsType as WbsTypeVM } from 'libs/work-breakdown-structures/src/lib/models/viewmodel/wbstype';
import { BsConfirmModalComponent } from '../../../common/modals/bs-confirm-modal.component';
import { CostCenterDto } from 'libs/twine-persist/src/lib/costcenters/models/dto/costcenter';
import { HttpErrorResponse } from '@angular/common/http';

describe(CostLibrarySettingsComponent.name, () => {
  let component: CostLibrarySettingsComponent;
  let fixture: ComponentFixture<CostLibrarySettingsComponent>;

  beforeEach(async(() => {

    const costLibraryServiceStub = <any>{
      update(id, patch) {
        return of([]);
      },
      get() {
        return of([]);
      },
    };

    const costCenterServiceStub=<any>{
      update(id, patch) {
        return of([]);
      }
    }

    TestBed.configureTestingModule({
      imports: [FormsModule, HttpClientTestingModule, RouterTestingModule, TwineCommonModule, TranslocoTestingModule, TranslocoLocaleModule.init()],
      // Don't declare TwineCommonModule's components here
      declarations: [
        CostLibrarySettingsComponent
      ],
      providers: [
        { provide: TwinePersistConfigService, useValue: { costLibraryURI: "http://localhost:49792/costlibraries" } },
        { provide: CostLibraryService, useFactory: () => costLibraryServiceStub },
        { provide: CostCenterService, useFactory: () => costCenterServiceStub }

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

  it('Should check ngOnInit', () => {
    let costLibraryService = TestBed.get(CostLibraryService);
    let spy = spyOn(costLibraryService, 'get');
    spy.and.returnValue(of(new Error('error')));

    component.ngOnInit();
    
    let list = [];
    for (let i = 1; i < 4; i++) {
      let List = { id: ''+i, name: 'name' + i }
      list.push(List);
    }    
    spy.and.returnValue(of(list));

    component.ngOnInit();
    expect(spy).toHaveBeenCalled();

  });

  it('Should call ngOnChanges', () => {
    component.ngOnChanges({ library: new SimpleChange(undefined, undefined, true) });

    let name = { name: 'New' };
    component.ngOnChanges({ library: new SimpleChange(undefined, name, true) });
    fixture.detectChanges();
    expect(component.name.hasValue).toBeTruthy();
  });

  it('Should validate name', () => {

    component.name.value = '';
    expect(component.validateNameBlur()).toBeFalsy();

    component.name.setInitialValue('name');
    component.name.value = 'hi';
    expect(component.validateNameBlur()).toBeFalsy();

    component.name.setInitialValue('name');
    component.name.value = 'edited';
    expect(component.validateNameBlur()).toBeTruthy();

    component.name.setInitialValue('name');
    component.name.value = 'name';
    expect(component.validateNameBlur()).toBeTruthy();

    component.library = new LibraryDataVM();
    component.library.id = '5';
    component.name.setInitialValue('name2');
    component.name.value = 'name2';
    component.name.dirty=true;
    expect(component.validateNameBlur()).toBeTruthy();
    expect(component.name.errorCode).toMatch('');

    component.name.dirty=false;
    expect(component.validateNameBlur()).toBeTruthy();
  })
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

  it("On Changing Name", () => {
    component.name.value = "Sample edited";
    component.changeName();
    expect(component.name.value).toBe("Sample edited");

    component.name.value="value";
    component.name.setInitialValue('value');
    component.changeName();
  });

  it('On Edit', () => {

    let event = { keyCode: Key.Up, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;

    component.onKeyUpEdit(event);
    expect(component.name.focused).toBeFalsy();

    event = { keyCode: Key.Space, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;

    component.onKeyUpEdit(event);
    expect(component.name.focused).toBeTruthy();    
  });

  it('Should be able to toggle online', () => {

    let event = { keyCode: Key.Up, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    component.onKeyUpOnline(event);

    component.library = new LibraryDataVM();
    component.library.id = 'Library 1';
    component.library.isOnline = false;
    event = { keyCode: Key.Enter, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    const spy = spyOn(component.libraryUpdated, 'emit');
    component.onKeyUpOnline(event);
    fixture.detectChanges();

    event = { keyCode: Key.Space, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    component.onKeyUpOnline(event);
    fixture.detectChanges();
    expect(spy).toHaveBeenCalled();
  });

  it('Should be able to enable Pricing', () => {
    let event = { keyCode: Key.Up, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    component.onKeyUpPricing(event);

    event = { keyCode: Key.Enter, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    component.library = new LibraryDataVM();
    component.library.costCenters = new Array<CostCenterVM>();
    let isCostCenter=component.hasCostCenters;
    component.onKeyUpPricing(event);
    component.confirmOk();
    let cc= component.costCenters;

    event = { keyCode: Key.Space, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    component.onKeyUpPricing(event);
    component.confirmCancel();
    expect(component.simpleModal.show).toBeTruthy();

    for (let i = 1; i < 4; i++) {
      let cc = new CostCenterVM();
      cc.id = '' + i;
      cc.name = "CostCenter" + 'i';
      cc.libraryId = "L" + "i";
      cc.order = i;
      component.library.costCenters.push(cc);
    };
    component.simpleModal = new BsSimpleModalComponent();
    component.onKeyUpPricing(event);
    component.confirmOk();
    expect(component.simpleModal.show).toBeTruthy();
  })

  it('should validate Center Name Key', () => {

    let logic = new TextInputLogic();
    logic.value = 'Largest Name to Validate the maximum length';
    expect(component.validateCenterNameKey(logic)).toBeFalsy();

    logic = new TextInputLogic();
    logic.value = 'name';
    expect(component.validateCenterNameKey(logic)).toBeTruthy();
  })

  it('should validate Center Name Key', () => {

    let logic = new TextInputLogic();
    logic.value = '';
    expect(component.validateCenterNameBlur(logic)).toBeFalsy();

    logic = new TextInputLogic();
    logic.value = 'name';
    expect(component.validateCenterNameBlur(logic)).toBeTruthy();
  })

  it('Should Remove costcenter', () => {

    let center = new CostCenterVM();
    center.name = 'CostCenter1';
    center.id = '1';
    center.order = 1;
    center.libraryId = 'L1';
    component.confirmModal = new BsConfirmModalComponent();

    component.library.costCenters = [];
    component.library.costCenters.push(center);
    component.onRemoveCostCenter(center);
    component.confirmOk();

    component.onRemoveCostCenter(center);
    component.confirmCancel();
    expect(component.confirmModal.show).toBeTruthy();

    component.library.costCenters = [];
    for (let i = 1; i < 4; i++) {
      let cc = new CostCenterVM();
      cc.id = '' + i;
      cc.name = "CostCenter" + 'i';
      cc.libraryId = "L" + "i";
      cc.order = i;
      component.library.costCenters.push(cc);
    };

    component.onRemoveCostCenter(center);
    component.confirmCancel();

    component.onRemoveCostCenter(center);
    component.confirmOk();
    expect(component.confirmModal.show).toBeTruthy();

  })

  it('should be able to Remove Wbs type', () => {
    let type = new WbsTypeVM();
    type.id = '1';
    type.name = 'wbsType1';
    type.order = 1;

    component.confirmModal = new BsConfirmModalComponent();
    component.onRemoveWbsType(type);
    component.confirmCancel();
    expect(component.confirmModal.show).toBeTruthy();

    let spy = spyOn(component.wbsTypeRemoved, 'emit');
    component.onRemoveWbsType(type);
    component.confirmOk();
    expect(spy).toHaveBeenCalled();

  });

  it('Should Close Panel', () => {
    component.name.value = 'value';
    component.name.errorCode = 'fieldMustBeMoreChars';
    let spy = spyOn(component.name, 'revertToOriginal');

    component.onSidePanelClose();
    expect(spy).toHaveBeenCalled();

    spy = spyOn(component.centerName, 'revertToOriginal');

    component.name.value = '';
    component.name.errorCode='';
    component.centerName.errorCode = 'fieldMustBeMoreChars';
   
    component.onSidePanelClose();
    expect(spy).toHaveBeenCalled();
  });

  it('Should disable the warning', () => {

    let spy=spyOn(component.modalChanged,'emit');
    component.cantDisableWarned();
    fixture.detectChanges();
    //expect(spy).toHaveBeenCalled();
  })

  it('Should validate center Rename on blur',()=>{
    expect(component.validateCenterRenameBlur()).toBeFalsy();
    expect(component.centerName.errorCode).toBe('fieldIsRequired');

    let costCenter = new CostCenterVM();
    costCenter.id = '1';
    costCenter.name = "CostCenter1";
    costCenter.libraryId = "L1";
    costCenter.order = 1;
    component.library.costCenters = new Array<CostCenterVM>();
    component.library.costCenters.push(costCenter);

    component.centerName.setInitialValue('new');
    component.centerName.value="CostCenter1";
    component.editingCenterId ='2';
    expect(component.validateCenterRenameBlur()).toBeFalsy();
    expect(component.centerName.errorCode).toBe('costCenterAlreadyExists');

    component.centerName.value="new center";
    expect(component.validateCenterRenameBlur()).toBeTruthy();

  })

  it('On double click',()=>{
    component.centerName.value='';
    component.centerName.errorCode='fieldMustBeMoreChars';
    
    let costCenter = new CostCenterVM();
    costCenter.id = '1';
    costCenter.name = "CostCenter1";
    costCenter.libraryId = "L1";
    costCenter.order = 1;

    component.onDoubleClick(costCenter);

    component.centerName.value='value';
    component.centerName.errorCode='';
    component.onDoubleClick(costCenter);

  })

  it('On Editor Focus out',()=>{
    component.centerName.value='value';
    component.centerName.errorCode='';

    component.centerName.setInitialValue('new');
    component.centerName.value="Test";
    component.onEditorFocusOut();

    component.centerName.setInitialValue('new');
    component.centerName.value="new";
    component.onEditorFocusOut();
    expect(component.editingCenterId).toBe(undefined);
  })

  it('On applying changes',()=>{
    component.centerName.value='';
    component.centerName.errorCode='fieldMustBeMoreChars';
    fixture.detectChanges();
    component.applyChanges();
    
    let costcenter=new CostCenterDto();
    costcenter.id='1';
    costcenter.name='costcenter';
    costcenter.libraryId='1';

    let costCenterService = TestBed.get(CostCenterService);
    let spy = spyOn(costCenterService, 'update');
    spy.and.returnValue(of(costcenter));
    var dummyElement = document.createElement('panel');
    document.getElementById = jasmine.createSpy('HTML Element').and.returnValue(dummyElement);

    component.centerName.value='test';
    component.centerName.setInitialValue('test');
    component.centerName.errorCode='';
    component.applyChanges();

    component.centerName.setInitialValue('new');
    component.centerName.value='test';
    let spyEmit=spyOn(component.costCenterRenamed,'emit');
    component.applyChanges();
    expect(spyEmit).toHaveBeenCalled();
    expect(component.editingCenterId).toBe(undefined);
    
    spy.and.returnValue(of(new HttpErrorResponse({status:409})));
    component.applyChanges();

  })
});
