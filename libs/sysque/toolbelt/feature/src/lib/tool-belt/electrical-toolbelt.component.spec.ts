import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ElectricalToolbeltComponent } from './electrical-toolbelt.component';
import {
  DxAccordionModule,
  DxButtonModule,
  DxNumberBoxModule,
  DxSwitchModule,
  DxTemplateHost,
  DxTemplateModule,
} from 'devextreme-angular';
import { ShiftSegmentComponent } from '../shift-segment/shift-segment.component';
import { RotateSegmentComponent } from '../rotate-segment/rotate-segment.component';
import { SwitchWithLabelVComponent } from '../switch-with-label-v/switch-with-label-v.component';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ShiftAction } from '../models/shift-action';
import { RotationDirection } from '../models/rotation-direction';
import { ShowSysquePopupAction } from '../+state/toolbelt.actions';
import { SysquePopupConfig } from '../models/sysque-popup-config';
import { AboutInfo } from '../models/about-info';
import { Store } from '@ngrx/store';
import { ToolBeltState } from '../+state/tool-belt.reducer';
import { AboutDialogComponent } from '../components/workspace/about-dialog/about-dialog.component';
import { SystemOptions } from '../models/system-options';
import { SysqueSystemOptionsComponent } from '../sysque-system-options/sysque-system-options.component';
import { RemoveSystem } from '../models/remove-system';
import { RemoveSystemComponent } from '../remove-system/remove-system.component';

const initialState = {
  toolItemGroups: [],
};
describe('ElectricalToolbelComponent', () => {
  let component: ElectricalToolbeltComponent;
  let fixture: ComponentFixture<ElectricalToolbeltComponent>;
  let store: Store<ToolBeltState>;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        ElectricalToolbeltComponent,
        ShiftSegmentComponent,
        SwitchWithLabelVComponent,
        RotateSegmentComponent,
      ],
      imports: [DxTemplateModule, DxAccordionModule, DxNumberBoxModule, DxButtonModule, DxSwitchModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        provideMockStore({
          initialState,
        }),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    store = TestBed.inject(Store);
    fixture = TestBed.createComponent(ElectricalToolbeltComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit rotation value and direction ', () => {
    component.emitRotationValue(5, RotationDirection.Left);
    expect(component.rotationValue).toBe(5);
    expect(component.rotationDirection).toBe(RotationDirection.Left);
  });

  it('should emit ShiftAction', () => {
    const shiftAction: ShiftAction = { toLeftEnd: false, toLeft: true, toRight: false, toRightEnd: false };

    component.emitShiftValue(shiftAction);
    expect(component.shiftAction).toBe(shiftAction);
  });

  it('show Popup should dispatch ShowSysquePopupAction', () => {
    const event = { itemData: { itemName: "About Electrical" } };
    const sysquePopupConfig = new SysquePopupConfig();
    sysquePopupConfig.component = AboutDialogComponent;
    sysquePopupConfig.data = new AboutInfo();
    (sysquePopupConfig.data as AboutInfo).companyName = 'Trimble Inc';
    (sysquePopupConfig.data as AboutInfo).productName = 'SysQue Electrical';
    (sysquePopupConfig.data as AboutInfo).version = '1.0.2';
    (sysquePopupConfig.data as AboutInfo).copyrights = '© Copyright 2023, Trimble Inc.';
    (sysquePopupConfig.data as AboutInfo).useremail = 'dummyuser@trimble.com';
    sysquePopupConfig.dragEnabled = true;
    sysquePopupConfig.visible = true;
    sysquePopupConfig.width = 700;
    sysquePopupConfig.height = 700;
    sysquePopupConfig.componentTitle = 'SysQue Electrical';
    sysquePopupConfig.hideOnOutsideClick = false;
    sysquePopupConfig.showCloseButton = true;
    jest.spyOn(store, 'dispatch');
    component.showSysquePopup(event);

    expect(store.dispatch).toHaveBeenCalledWith(ShowSysquePopupAction({ sysquePopupConfig: sysquePopupConfig }));
  });
  
  it('should create system create dialog', () => {
    const sysquePopupConfig = new SysquePopupConfig();
    const systemOptions = new SystemOptions();
    systemOptions.buttonLabel = 'Create';
    sysquePopupConfig.component = SysqueSystemOptionsComponent;
    sysquePopupConfig.data = systemOptions;
    sysquePopupConfig.dragEnabled = true;
    sysquePopupConfig.visible = true;
    sysquePopupConfig.width = 493;
    sysquePopupConfig.height = 331;
    sysquePopupConfig.componentTitle = "Create System";
    sysquePopupConfig.hideOnOutsideClick = false;
    sysquePopupConfig.showCloseButton = true;
  
    const result = component.createSystemCreateDialog(sysquePopupConfig);
  
    expect(result).toEqual(sysquePopupConfig);
  });

  it('should create rename system dialog', () => {
    const sysquePopupConfig = new SysquePopupConfig();
    const systemOptions = new SystemOptions();
    systemOptions.buttonLabel = 'Apply';
    sysquePopupConfig.component = SysqueSystemOptionsComponent;
    sysquePopupConfig.data = systemOptions;
    sysquePopupConfig.dragEnabled = true;
    sysquePopupConfig.visible = true;
    sysquePopupConfig.width = 493;
    sysquePopupConfig.height = 331;
    sysquePopupConfig.componentTitle = "Rename System";
    sysquePopupConfig.hideOnOutsideClick = false;
    sysquePopupConfig.showCloseButton = true;
  
    const result = component.createRenameSystemDialog(sysquePopupConfig);
  
    expect(result).toEqual(sysquePopupConfig);
  });
  
  it('should create remove system dialog', () => {
    const sysquePopupConfig = new SysquePopupConfig();
    const removeSystem = new RemoveSystem();
    removeSystem.msgSystemName = 'XYZ';
    sysquePopupConfig.component = RemoveSystemComponent;
    sysquePopupConfig.data = removeSystem;
    sysquePopupConfig.dragEnabled = true;
    sysquePopupConfig.visible = true;
    sysquePopupConfig.width = 493;
    sysquePopupConfig.height = 267;
    sysquePopupConfig.componentTitle = 'Remove System';
    sysquePopupConfig.hideOnOutsideClick = true;
    sysquePopupConfig.showCloseButton = false;
  
    const result = component.createRemoveSystemDialog(sysquePopupConfig);
  
    expect(result).toEqual(sysquePopupConfig);
  });



  it('should call createAboutSysQueDialog', () => {
    component.createAboutSysQueDialog = jest.fn();
    const spy = jest.spyOn(component, 'createAboutSysQueDialog')
    const event = {itemData:{itemName:"About Electrical"}}
    component.showSysquePopup(event);
    expect(spy).toHaveBeenCalled();
  });

  it('should call createImportScheduleDialog', () => {
    component.createImportScheduleDialog = jest.fn();
    const spy = jest.spyOn(component, 'createImportScheduleDialog')
    const event = {itemData:{itemName:"Import Schedule"}}
    component.showSysquePopup(event);
    expect(spy).toHaveBeenCalled();
  });

  it('should call createSystemCreateDialog', () => {
    component.createSystemCreateDialog = jest.fn();
    const spy = jest.spyOn(component, 'createSystemCreateDialog')
    const event = {itemData:{itemName:"Apply Equipment Details"}}
    component.showSysquePopup(event);
    expect(spy).toHaveBeenCalled();
  });

  it('should call createRenameSystemDialog', () => {
    component.createRenameSystemDialog = jest.fn();
    const spy = jest.spyOn(component, 'createRenameSystemDialog')
    const event = {itemData:{itemName:"Code Checking"}}
    component.showSysquePopup(event);
    expect(spy).toHaveBeenCalled();
  });

  it('should call createRemoveSystemDialog', () => {
    component.createRemoveSystemDialog = jest.fn();
    const spy = jest.spyOn(component, 'createRemoveSystemDialog')
    const event = {itemData:{itemName:"Go To System"}}
    component.showSysquePopup(event);
    expect(spy).toHaveBeenCalled();
  });
});