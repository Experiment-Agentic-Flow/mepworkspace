/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { SystemManagerComponent } from './system-manager.component';
import { SYSTEM_MANAGER_FACADE_TOKEN } from '../../../../../data-access/src/lib/domain/facades-models/system-manager-facade-interface';
import { Subject, of } from 'rxjs';
import { SystemManagerRowVm } from '../../models/system-manager-row-vm';
import { ContainmentTypes } from '../../../../../../shared/ui/src/lib/enums/containment-items';
import { SystemManagerInfo } from '../../models/system-manager-model';
import { SystemManagerExportReturnCodes } from '../../../../../../shared/ui/src/lib/enums/system-manager-export-return-codes';
import { GlobalConstants } from '../../constants/global-constants';
import { AlertType } from '../../../../../../shared/ui/src/lib/enums/alert-types';
import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { QueryList } from '@angular/core';
import { SystemManagerRowTemplateComponent } from './system-manager-row-template/system-manager-row-template.component';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { SystemOptionsReturnCodes } from '../../sysque-system-category-options/sysque-system-category-options.component';
import { ReorderEvent } from 'devextreme/ui/sortable';
import { DxoItemDraggingModule } from 'devextreme-angular/ui/nested';
import { DxButtonModule, DxListModule, DxMenuModule } from 'devextreme-angular';

describe('SystemManagerComponent', () => {
  let component: SystemManagerComponent;
  let fixture: ComponentFixture<SystemManagerComponent>;
  let systemManagerFacade: any;
  let event: Event;

  beforeEach(() => {
    systemManagerFacade = {
      getVisibleInvisibleSystems: jest.fn().mockReturnValue(of([])),
      onExportClick: jest.fn(),
      onWindowResize: jest.fn(),
      browseFile: jest.fn().mockReturnValue(of('')),
      updateLocalStorage: jest.fn(),
      onSystemManagerItemClick: jest.fn(),
      getState: jest.fn(),
      saveReorderedSystems: jest.fn().mockReturnValue(SystemOptionsReturnCodes.Success),
    };

    TestBed.configureTestingModule({
      imports: [DxoItemDraggingModule, DxButtonModule, DxListModule, DxMenuModule],
      declarations: [SystemManagerComponent],
      providers: [{ provide: SYSTEM_MANAGER_FACADE_TOKEN, useValue: systemManagerFacade }],
    }).compileComponents();

    systemManagerFacade = TestBed.inject(SYSTEM_MANAGER_FACADE_TOKEN);
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SystemManagerComponent);
    component = fixture.componentInstance;
    component.data = new SystemManagerInfo();
    component.visibleInvisibleSystems = [new SystemManagerRowVm('1', 'Shape1', false, 'System1', '1')];
    event = new Event('click');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call systemManagerFacade.getVisibleInvisibleSystems and set listDataSource when ngOnInit is called', () => {
    const response = [
      { id: 1, name: 'System 1', systemShape: 'test' },
      { id: 2, name: 'System 2', systemShape: 'test' },
    ];
    const spy = jest.spyOn(systemManagerFacade, 'getVisibleInvisibleSystems').mockReturnValue(of(response));
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
    expect(component.visibleInvisibleSystems).toEqual([
      { index: '0', label: 'System 1', order: 1, shape: 'test', switchValue: false },
      { index: '1', label: 'System 2', order: 2, shape: 'test', switchValue: false },
    ]);
  });

  it('should set title to "All Systems" and specificItems to false when item name is "All Systems"', () => {
    component.visibleInvisibleSystems = [
      new SystemManagerRowVm('System1', 'Shape1'),
      new SystemManagerRowVm('System2', 'Shape2'),
      new SystemManagerRowVm('System3', ContainmentTypes.LadderCableTray),
    ];
    component.handleItemClick({ itemData: { name: GlobalConstants.AllSystemKey } });

    expect(component.title).toBe(GlobalConstants.AllSystemKey);
    expect(component.specificItems).toBe(false);
    expect(component.selectedItem).toBe(GlobalConstants.AllSystemKey);
  });

  it('should set title to item name and specificItems to true when item name is not "All Systems"', () => {
    const system: SystemManagerRowVm = {
      label: 'System1',
      order: 'System1',
      switchValue: true,
      index: '1',
      shape: 'Shape1',
      selected: false,
    };
    component.visibleInvisibleSystems = [
      new SystemManagerRowVm('System1', 'Shape1', false, 'System1', '1'),
      new SystemManagerRowVm('System2', 'Shape2'),
      new SystemManagerRowVm('System3', ContainmentTypes.LadderCableTray),
    ];
    component.visibleInvisibleSystems[0].switchValue = false;
    component.systemsSwitched = ['System1'];
    component.handleItemClick({ itemData: { name: 'Shape1' } });

    expect(component.title).toBe('Shape1');
    expect(component.specificItems).toBe(true);
    expect(component.specificMenuSystems).toEqual([system]);
    expect(component.selectedItem).toBe('Shape1');
  });

  it('should include systems with shape in ContainmentTypes when item name is "Containment"', () => {
    const system: SystemManagerRowVm = {
      label: 'System3',
      order: 'System3',
      switchValue: false,
      index: '1',
      shape: ContainmentTypes.LadderCableTray,
      selected: false,
    };
    component.visibleInvisibleSystems = [
      new SystemManagerRowVm('System1', 'Shape1'),
      new SystemManagerRowVm('System2', 'Shape2'),
      new SystemManagerRowVm('System3', ContainmentTypes.LadderCableTray, false, 'System3', '1'),
    ];
    component.handleItemClick({ itemData: { name: 'Containment' } });

    expect(component.title).toBe('Containment');
    expect(component.specificItems).toBe(true);
    expect(component.specificMenuSystems).toEqual([system]);
  });

  it('should set specificMenuSystems to empty array when no systems have matching shape', () => {
    component.visibleInvisibleSystems = [
      new SystemManagerRowVm('System1', 'Shape1'),
      new SystemManagerRowVm('System2', 'Shape2'),
      new SystemManagerRowVm('System3', ContainmentTypes.LadderCableTray),
    ];
    component.handleSubItemClick(event, 'test');

    expect(component.specificItems).toBe(true);
    expect(component.specificMenuSystems).toEqual([]);
    expect(component.selectedItem).toBe('test');
  });

  it('should add "All Systems" to menuItems', () => {
    component.getShapes();
    expect(component.menuItems[0].name).toEqual('All Systems');
  });

  it('should add unique system shapes to menuItems', () => {
    component.menuItems = [];
    component.visibleInvisibleSystems = [
      new SystemManagerRowVm('System1', 'Shape1'),
      new SystemManagerRowVm('System2', 'Shape2'),
      new SystemManagerRowVm('System3', 'Shape1'),
    ];
    component.getShapes();
    const shapeNames = component.menuItems.map((item) => item.name);
    expect(shapeNames).toEqual(['All Systems', 'Shape1', 'Shape2']);
  });

  it('should add containment types as subItems of "Containment"', () => {
    component.visibleInvisibleSystems = [
      new SystemManagerRowVm('System1', ContainmentTypes.LadderCableTray),
      new SystemManagerRowVm('System2', ContainmentTypes.ChannelCableTray),
    ];
    component.getShapes();
    const containmentItem = component.menuItems.find((item) => item.name === 'Containment');
    expect(containmentItem?.subItems).toEqual([ContainmentTypes.LadderCableTray, ContainmentTypes.ChannelCableTray]);
  });

  it('should not add duplicate containment types to "Containment"', () => {
    component.visibleInvisibleSystems = [
      new SystemManagerRowVm('System1', ContainmentTypes.LadderCableTray),
      new SystemManagerRowVm('System2', ContainmentTypes.LadderCableTray),
    ];
    component.getShapes();
    const containmentItem = component.menuItems.find((item) => item.name === 'Containment');
    expect(containmentItem?.subItems).toEqual([ContainmentTypes.LadderCableTray]);
  });

  it('should emit the close event', () => {
    jest.spyOn(component.close, 'emit');
    component.closeWindow();
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should add systemChecked to systemsChecked array when onRowCheckedChange is called', () => {
    const systems: SystemManagerRowVm[] = [
      {
        label: 'Test System',
        order: '1',
        switchValue: false,
        index: '0',
        shape: 'Conduit',
        selected: false,
      },
    ];
    component.allSystemsSelected = false;
    component.specificMenuSystems = systems;
    const label = 'Test System';

    component.onRowCheckedChange({ label, detail: true });

    expect(component.systemsChecked).toContain(label);
    expect(component.specificMenuSystems[0].selected).toBeTruthy();
  });

  it('should remove label from systemsChecked array when onRowCheckedChange is called with detail as false', () => {
    const systems: SystemManagerRowVm[] = [
      {
        label: 'Test Label',
        order: '1',
        switchValue: false,
        index: '0',
        shape: 'Conduit',
        selected: true,
      },
    ];
    component.allSystemsSelected = true;
    component.visibleInvisibleSystems = systems;
    const label = 'Test Label';
    component.systemsChecked = [label];

    component.onRowCheckedChange({ label, detail: false });

    expect(component.systemsChecked).not.toContain(label);
    expect(component.visibleInvisibleSystems[0].selected).toBeFalsy();
  });

  it('should set exportButtonClicked to true and return when it is initially false', () => {
    const spy = jest.spyOn(systemManagerFacade, 'onExportClick');
    component.exportButtonClicked = false;
    const systems: SystemManagerRowVm[] = [
      {
        label: 'system 1',
        order: '1',
        switchValue: false,
        index: '0',
        shape: 'Conduit',
        selected: true,
      },
    ];
    component.allSystemsSelected = false;
    component.specificMenuSystems = systems;

    component.onExportClick();

    expect(component.exportButtonClicked).toBe(true);
    expect(spy).not.toHaveBeenCalled();
    expect(component.specificMenuSystems[0].selected).toBeFalsy();
  });

  it('should call onExportClick on the facade when exportButtonClicked is true', () => {
    const systems: SystemManagerRowVm[] = [
      {
        label: 'system 1',
        order: '1',
        switchValue: false,
        index: '0',
        shape: 'Conduit',
        selected: true,
      },
    ];
    component.allSystemsSelected = true;
    component.visibleInvisibleSystems = systems;
    const spy = jest
      .spyOn(systemManagerFacade, 'onExportClick')
      .mockReturnValue(of(SystemManagerExportReturnCodes.Success));
    component.exportButtonClicked = true;

    component.onExportClick();

    expect(spy).toHaveBeenCalled();
    expect(component.visibleInvisibleSystems[0].selected).toBeFalsy();
  });

  it('should call showAlert with success message when export is successful', () => {
    jest.spyOn(systemManagerFacade, 'onExportClick').mockReturnValue(of(SystemManagerExportReturnCodes.Success));
    component.exportButtonClicked = true;
    component.showAlert = jest.fn();
    component.onExportClick();
    expect(component.showAlert).toHaveBeenCalledWith(GlobalConstants.SystemExportSuccess, AlertType.Success);
  });

  it('should call showAlert with warning message when export is not successful', () => {
    jest
      .spyOn(systemManagerFacade, 'onExportClick')
      .mockReturnValue(of(SystemManagerExportReturnCodes.NotSysQueSystem));
    component.exportButtonClicked = true;
    component.showAlert = jest.fn();
    component.onExportClick();
    expect(component.showAlert).toHaveBeenCalledWith(GlobalConstants.NoSysQueSystem, AlertType.Warning);
  });

  it('should set exportButtonClicked to false when onCancelRequestClick is called', () => {
    const systems: SystemManagerRowVm[] = [
      {
        label: 'system 1',
        order: '1',
        switchValue: false,
        index: '0',
        shape: 'Conduit',
        selected: true,
      },
    ];
    component.allSystemsSelected = true;
    component.visibleInvisibleSystems = systems;

    component.onCancelRequestClick();

    expect(component.exportButtonClicked).toBe(false);
    expect(component.visibleInvisibleSystems[0].selected).toBeFalsy();
  });

  it('should set isChecked to true when onCheckboxChange is called with event.target.checked as true', () => {
    const event = { target: { checked: true } } as unknown as Event;
    component.onCheckboxChange(event as unknown as Event);
    expect(component.isChecked).toBe(true);
  });

  it('should set isChecked to false when onCheckboxChange is called with event.target.checked as false', () => {
    const event = { target: { checked: false } } as unknown as Event;
    component.onCheckboxChange(event as unknown as Event);
    expect(component.isChecked).toBe(false);
  });

  it('should call onWindowResize on the facade with nonAlertHeight and set height and warningMessage when onDismissClick is called', () => {
    const spy = jest.spyOn(systemManagerFacade, 'onWindowResize');
    component.nonAlertHeight = 100;
    component.onDismissClick();
    expect(spy).toHaveBeenCalledWith(component.nonAlertHeight);
    expect(component.warningMessage).toBe('');
  });

  it('should call onWindowResize on the facade with alertHeight and set height, warningMessage, and alertType when showAlert is called', fakeAsync(() => {
    const spy = jest.spyOn(systemManagerFacade, 'onWindowResize');
    const message = 'Test Message';
    const alertType = 'Test Alert Type';
    component.alertHeight = 200;

    component.showAlert(message, alertType);

    expect(component.warningMessage).toBe(message);

    tick(5000);

    expect(spy).toHaveBeenCalledWith(component.alertHeight);
    expect(component.warningMessage).toBe('');
    expect(component.alertType).toBe(alertType);
  }));

  it('should return add button object with the correct properties', () => {
    component.data = new SystemManagerInfo();
    component.data.addButton = 'Add Button';
    const button = component.addButtonValues;

    expect(button.name).toBe(component.data.addButton);
    expect(button.width).toBe('100%');
    expect(button.isBordered).toBeTruthy();
    expect(button.imageSrc).toBe('assets/img/slide_add.png');
    expect(typeof button.click).toBe('function');
  });

  it('should return export systems button object with the correct properties', () => {
    component.data = new SystemManagerInfo();
    component.data.exportButton = 'Export Systems';
    const button = component.exportSystemsButtonValues;

    expect(button.name).toBe(component.data.exportButton);
    expect(button.width).toBe('100%');
    expect(button.imageSrc).toBe('assets/img/export_system_icon.png');
    expect(typeof button.click).toBe('function');
  });

  it('should return cancel request button object with the correct properties', () => {
    component.data = new SystemManagerInfo();
    component.data.cancelRequestButton = 'Cancel Request';
    const button = component.cancelRequestButtonValues;

    expect(button.name).toBe(component.data.cancelRequestButton);
    expect(button.width).toBe('100%');
    expect(button.imageSrc).toBe('assets/img/export_system_icon.png');
    expect(typeof button.click).toBe('function');
  });

  it('should return import systems button object with the correct properties', () => {
    component.data = new SystemManagerInfo();
    component.data.importButton = 'Import systems';
    const button = component.importSystemsButtonValues;

    expect(button.name).toBe(component.data.importButton);
    expect(button.width).toBe('25%');
    expect(button.imageSrc).toBe('assets/img/import_system_icon.png');
    expect(typeof button.click).toBe('function');
  });

  it('should get a valid file name and create the dialog for import systems on onImportClick click', fakeAsync(() => {
    const filePath = 'a\\bc\\test-file.SYSELECTRICAL';
    const filePathStream = new Subject<string>();
    const spy1 = jest.spyOn(systemManagerFacade, 'browseFile').mockReturnValue(filePathStream.asObservable());
    const spy2 = jest.spyOn(systemManagerFacade, 'updateLocalStorage');
    const spy3 = jest.spyOn(systemManagerFacade, 'onSystemManagerItemClick').mockImplementation(() => {});
    const sysquePopupConfig = new SysquePopupConfig();
    sysquePopupConfig.width = 780;
    sysquePopupConfig.height = 700;
    const dialogRoute = 'dialog/import-systems-dialog';
    component.onImportClick();    
    filePathStream.next('skipThisValue');
    tick();
    filePathStream.next(filePath);
    tick();
    expect(spy1).toHaveBeenCalled();
    expect(spy2).toHaveBeenCalledWith(GlobalConstants.IMPORT_SYSTEMS_FILE, filePath);
    expect(spy3).toHaveBeenCalledWith(
      dialogRoute,
      sysquePopupConfig.width,
      sysquePopupConfig.height
    );
    filePathStream.complete();
  }));

  it('should return early if event is null or undefined', () => {
    const spy = jest.spyOn(systemManagerFacade, 'getVisibleInvisibleSystems');
    spy.mockClear();

    component.storageEventListener(null);

    expect(spy).not.toHaveBeenCalled();
  });

  it('should call getVisibleInvisibleSystems if event.key is IMPORT_SYSTEMS_SUCCESS', () => {
    const spy = jest.spyOn(systemManagerFacade, 'getVisibleInvisibleSystems');
    const event = { key: GlobalConstants.IMPORT_SYSTEMS_SUCCESS } as StorageEvent;

    component.storageEventListener(event);

    expect(spy).toHaveBeenCalled();
  });

  it('should not call getVisibleInvisibleSystems if event.key is not IMPORT_SYSTEMS_SUCCESS', () => {
    const spy = jest.spyOn(systemManagerFacade, 'getVisibleInvisibleSystems');
    spy.mockClear();
    const event = { key: 'someOtherKey' } as StorageEvent;

    component.storageEventListener(event);

    expect(spy).not.toHaveBeenCalled();
  });

  it('should update visibleInvisibleSystems when storageEventListener is called with SYSTEM_DELETED_SUCCESS', () => {
    const event = { key: GlobalConstants.SYSTEM_DELETED_SUCCESS } as StorageEvent;
    component.deletedSystemName = 'otherSystem';
    component.visibleInvisibleSystems = [
      {
        label: 'testSystem1',
        order: '',
        switchValue: false,
        index: '',
        shape: '',
      },
      {
        label: 'otherSystem',
        order: '',
        switchValue: false,
        index: '',
        shape: '',
      },
    ];
    component.specificMenuSystems = [
      {
        label: 'testSystem2',
        order: '',
        switchValue: false,
        index: '',
        shape: '',
      },
      {
        label: 'otherSystem',
        order: '',
        switchValue: false,
        index: '',
        shape: '',
      },
    ];

    component.storageEventListener(event);

    expect(component.visibleInvisibleSystems.length).toEqual(1);
    expect(component.visibleInvisibleSystems[0].label).toEqual('testSystem1');
    expect(component.specificMenuSystems.length).toEqual(1);
    expect(component.specificMenuSystems[0].label).toEqual('testSystem2');
  });

  it('should hide context menus of all row templates except the one with the given label', () => {
    const rowTemplates = new QueryList<SystemManagerRowTemplateComponent>();
    const rowTemplate1 = new SystemManagerRowTemplateComponent();
    const rowTemplate2 = new SystemManagerRowTemplateComponent();
    rowTemplate1.rowVm = { order: '1', switchValue: false, label: 'label1', index: '1', shape: 'Shape1' };
    rowTemplate2.rowVm = { order: '1', switchValue: false, label: 'label2', index: '1', shape: 'Shape1' };
    rowTemplate1.contextMenu = {
      hideContextMenu: jest.fn(),
      contextMenuVisibility: jest.fn(),
      emitEvent: jest.fn(),
      menuItems: [],
      contextMenuItemSelected: null,
      contextMenuOpened: null,
      isContextMenuVisible: false,
    };

    rowTemplate2.contextMenu = {
      hideContextMenu: jest.fn(),
      contextMenuVisibility: jest.fn(),
      emitEvent: jest.fn(),
      menuItems: [],
      contextMenuItemSelected: null,
      contextMenuOpened: null,
      isContextMenuVisible: false,
    };
    rowTemplates.reset([rowTemplate1, rowTemplate2]);
    component.rowTemplates = rowTemplates;
    component.visibleInvisibleSystems = [
      { label: 'label1', order: '1', switchValue: false, index: '1', shape: 'Shape1', selected: false },
    ];

    component.handleContextMenuVisibility('label1');

    expect(rowTemplate1.contextMenu.hideContextMenu).not.toHaveBeenCalled();
    expect(rowTemplate2.contextMenu.hideContextMenu).toHaveBeenCalled();
    expect(component.visibleInvisibleSystems[0].selected).toBeTruthy();
  });

  it('should maintain row selection despite context menu state', () => {
    const rowTemplates = new QueryList<SystemManagerRowTemplateComponent>();
    const rowTemplate1 = new SystemManagerRowTemplateComponent();
    const rowTemplate2 = new SystemManagerRowTemplateComponent();
    rowTemplate1.rowVm = { order: '1', switchValue: false, label: 'label1', index: '1', shape: 'Shape1' };
    rowTemplate2.rowVm = { order: '1', switchValue: false, label: 'label2', index: '1', shape: 'Shape1' };
    rowTemplate1.contextMenu = {
      hideContextMenu: jest.fn(),
      contextMenuVisibility: jest.fn(),
      emitEvent: jest.fn(),
      menuItems: [],
      contextMenuItemSelected: null,
      contextMenuOpened: null,
      isContextMenuVisible: false,
    };

    rowTemplate2.contextMenu = {
      hideContextMenu: jest.fn(),
      contextMenuVisibility: jest.fn(),
      emitEvent: jest.fn(),
      menuItems: [],
      contextMenuItemSelected: null,
      contextMenuOpened: null,
      isContextMenuVisible: false,
    };
    rowTemplates.reset([rowTemplate1, rowTemplate2]);
    component.rowTemplates = rowTemplates;
    component.visibleInvisibleSystems = [
      { label: 'label1', order: '1', switchValue: true, index: '1', shape: 'Shape1', selected: false },
    ];

    component.handleContextMenuVisibility('label1');

    expect(component.visibleInvisibleSystems[0].selected).toBeTruthy();
  });

  it('should call updateLocalStorage and onSystemManagerItemClick when deleteSystem is called', () => {
    const item = 'testItem';
    const state = { selectedSystem: '' };
    const dialogRoute = 'dialog/delete-system-dialog';
    const sysquePopupConfig = { width: 505, height: 210 };

    jest.spyOn(systemManagerFacade, 'getState').mockReturnValue(state);
    jest.spyOn(systemManagerFacade, 'updateLocalStorage');
    jest.spyOn(systemManagerFacade, 'onSystemManagerItemClick');

    component.deleteSystemLogic(item);

    expect(systemManagerFacade.updateLocalStorage).toHaveBeenCalledWith(
      GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY,
      state
    );
    expect(systemManagerFacade.updateLocalStorage).toHaveBeenCalledWith(
      GlobalConstants.SCOPE,
      GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY
    );
    expect(systemManagerFacade.onSystemManagerItemClick).toHaveBeenCalledWith(
      dialogRoute,
      sysquePopupConfig.width,
      sysquePopupConfig.height
    );
  });

  it('should call updateLocalStorage and onSystemManagerItemClick when renameSystem is called', () => {
    const item = 'testItem';
    const state = { selectedSystem: '' };
    const dialogRoute = 'dialog/rename-system-dialog';
    const sysquePopupConfig = { width: 505, height: 277 };

    jest.spyOn(systemManagerFacade, 'getState').mockReturnValue(state);
    jest.spyOn(systemManagerFacade, 'updateLocalStorage');
    jest.spyOn(systemManagerFacade, 'onSystemManagerItemClick');

    component.renameSystem(item);

    expect(systemManagerFacade.updateLocalStorage).toHaveBeenCalledWith(
      GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY,
      state
    );
    expect(systemManagerFacade.updateLocalStorage).toHaveBeenCalledWith(
      GlobalConstants.SCOPE,
      GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY
    );
    expect(systemManagerFacade.onSystemManagerItemClick).toHaveBeenCalledWith(
      dialogRoute,
      sysquePopupConfig.width,
      sysquePopupConfig.height
    );
  });

  it('should update specificMenuSystems when storageEventListener is called with SYSTEM_RENAMED_SUCCESS', () => {
    const event = { key: GlobalConstants.SYSTEM_RENAMED_SUCCESS } as StorageEvent;
    const systems: SystemInfo[] = [
      {
        name: 'system 1',
        unitType: '',
        id: '1',
        inVisibility: 'true',
        systemShape: 'Conduit',
        isHangerEnabled: false,
        isClearance: false,
      },
    ];
    jest.spyOn(systemManagerFacade, 'getVisibleInvisibleSystems').mockReturnValue(of(systems));
    component.specificMenuSystems = [
      {
        label: 'testSystem2',
        order: '1',
        switchValue: false,
        index: '',
        shape: '',
      },
    ];

    component.storageEventListener(event);

    expect(component.specificMenuSystems[0].label).toEqual(systems[0].name);
  });

  it('should call updateLocalStorage and onSystemManagerItemClick when duplicateSystem is called', () => {
    const item = 'testItem';
    const state = { selectedSystem: '' };
    const dialogRoute = 'dialog/duplicate-system-dialog';
    const sysquePopupConfig = { width: 505, height: 277 };

    jest.spyOn(systemManagerFacade, 'getState').mockReturnValue(state);
    jest.spyOn(systemManagerFacade, 'updateLocalStorage');
    jest.spyOn(systemManagerFacade, 'onSystemManagerItemClick');

    component.duplicateSystem(item);

    expect(systemManagerFacade.updateLocalStorage).toHaveBeenCalledWith(
      GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY,
      {
        ...state,
        selectedSystem: item,
        selectedCategory: undefined
      }
    );
    expect(systemManagerFacade.onSystemManagerItemClick).toHaveBeenCalledWith(
      dialogRoute,
      sysquePopupConfig.width,
      sysquePopupConfig.height
    );
  });

  it('should call updateLocalStorage and onSystemManagerItemClick when setComponentPriority is called', () => {
    const item = 'testItem';
    const state = { selectedSystem: '' };
    const dialogRoute = 'dialog/fitting-prioritization-dialog';
    const sysquePopupConfig = { width: 450, height: 762 };

    jest.spyOn(systemManagerFacade, 'getState').mockReturnValue(state);
    jest.spyOn(systemManagerFacade, 'updateLocalStorage');
    jest.spyOn(systemManagerFacade, 'onSystemManagerItemClick');

    component.setComponentPriority(item);

    expect(systemManagerFacade.updateLocalStorage).toHaveBeenCalledWith(
      GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY,
      state
    );
    expect(systemManagerFacade.updateLocalStorage).toHaveBeenCalledWith(
      GlobalConstants.SCOPE,
      GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY
    );
    expect(systemManagerFacade.onSystemManagerItemClick).toHaveBeenCalledWith(
      dialogRoute,
      sysquePopupConfig.width,
      sysquePopupConfig.height
    );
  });

  it('should update specificMenuSystems when storageEventListener is called with SYSTEM_DUPLICATED_SUCCESS', () => {
    const event = { key: GlobalConstants.SYSTEM_DUPLICATED_SUCCESS } as StorageEvent;
    const systems: SystemInfo[] = [
      {
        name: 'system 1',
        unitType: '',
        id: '1',
        inVisibility: 'true',
        systemShape: 'Conduit',
        isHangerEnabled: false,
        isClearance: false,
      },
      {
        name: 'system 2',
        unitType: '',
        id: '1',
        inVisibility: 'true',
        systemShape: 'Conduit',
        isHangerEnabled: false,
        isClearance: false,
      },
      {
        name: 'system 2',
        unitType: '',
        id: '1',
        inVisibility: 'true',
        systemShape: 'FieldFabConduit',
        isHangerEnabled: false,
        isClearance: false,
      },
    ];
    jest.spyOn(systemManagerFacade, 'getVisibleInvisibleSystems').mockReturnValue(of(systems));
    component.duplicateSystemShape = 'Conduit';
    component.specificMenuSystems = [
      {
        label: 'system 2',
        order: '1',
        switchValue: false,
        index: '',
        shape: 'Conduit',
      },
    ];

    component.storageEventListener(event);

    expect(component.specificMenuSystems.length).toEqual(2);
    expect(component.specificMenuSystems[0].label).toEqual(systems[0].name);
    expect(component.specificMenuSystems[1].label).toEqual(systems[1].name);
  });

  it('should discard changes for systems list', () => {
    const systems: SystemInfo[] = [
      {
        name: 'system 1',
        unitType: '',
        id: '10',
        inVisibility: 'true',
        systemShape: 'Conduit',
        isHangerEnabled: false,
        isClearance: false,
      },
      {
        name: 'system 2',
        unitType: '',
        id: '20',
        inVisibility: 'true',
        systemShape: 'Conduit',
        isHangerEnabled: false,
        isClearance: false,
      },
    ];
    component.visibleInvisibleSystems = [
      {
        label: 'system 1',
        order: '1',
        switchValue: false,
        index: '',
        shape: 'Conduit',
        selected: true,
      },
      {
        label: 'system 2',
        order: '1',
        switchValue: false,
        index: '',
        shape: 'Conduit',
        selected: false,
      },
    ];
    jest.spyOn(systemManagerFacade, 'getVisibleInvisibleSystems').mockReturnValue(of(systems));

    component.onDiscardChangesClick();

    expect(component.visibleInvisibleSystems[0].order).toEqual('10');
    expect(component.visibleInvisibleSystems[1].order).toEqual('20');
    expect(component.visibleInvisibleSystems[0].selected).toBeFalsy();
  });

  it('should return saveReorderedSystems Success ', () => {
    component.visibleInvisibleSystems = [
      {
        label: 'system 1',
        order: '1',
        switchValue: false,
        index: '',
        shape: 'Conduit',
        selected: true,
      },
    ];
    jest.spyOn(systemManagerFacade, 'saveReorderedSystems').mockReturnValue(of(SystemOptionsReturnCodes.Success));
    jest.spyOn(component, 'showAlert');
    component.onSaveChangesClick();
    expect(component.showAlert).toHaveBeenCalledWith(GlobalConstants.ChangesSaveSuccessfully, AlertType.Success);
    expect(component.visibleInvisibleSystems[0].selected).toBeFalsy();
  });

  it('should return saveReorderedSystems Failed ', () => {
    component.visibleInvisibleSystems = [
      {
        label: 'system 1',
        order: '1',
        switchValue: false,
        index: '',
        shape: 'Conduit',
      },
    ];
    jest.spyOn(systemManagerFacade, 'saveReorderedSystems').mockReturnValue(of(SystemOptionsReturnCodes.Failed));
    jest.spyOn(component, 'showAlert');

    component.onSaveChangesClick();

    expect(component.showAlert).toHaveBeenCalledWith(GlobalConstants.ReorderingSystemsFailed, AlertType.Warning);
  });

  it('should call dragAndDropFromTopToBottom when startIndex is less than endIndex', () => {
    const systems: SystemManagerRowVm[] = [
      {
        label: 'system 1',
        order: '1',
        switchValue: false,
        index: '0',
        shape: 'Conduit',
      },
      {
        label: 'system 2',
        order: '2',
        switchValue: false,
        index: '1',
        shape: 'Conduit',
      },
      {
        label: 'system 3',
        order: '3',
        switchValue: false,
        index: '2',
        shape: 'Conduit',
      },
    ];
    component.visibleInvisibleSystems = systems;
    const eventMock: ReorderEvent = {
      fromIndex: 0,
      toIndex: 2,
      component: undefined,
      element: undefined,
      itemElement: undefined,
      fromComponent: undefined,
      toComponent: undefined,
      dropInsideItem: false,
    };

    component.reorderLogic(eventMock);

    expect(component.visibleInvisibleSystems[0].label).toEqual('system 2');
    expect(component.visibleInvisibleSystems[1].label).toEqual('system 3');
    expect(component.visibleInvisibleSystems[2].label).toEqual('system 1');
  });

  it('should call dragAndDropFromBottomToTop when startIndex is greater than endIndex', () => {
    const systems: SystemManagerRowVm[] = [
      {
        label: 'system 1',
        order: '1',
        switchValue: false,
        index: '0',
        shape: 'Conduit',
      },
      {
        label: 'system 2',
        order: '2',
        switchValue: false,
        index: '1',
        shape: 'Conduit',
      },
      {
        label: 'system 3',
        order: '3',
        switchValue: false,
        index: '2',
        shape: 'Conduit',
      },
    ];
    component.visibleInvisibleSystems = systems;
    const eventMock: ReorderEvent = {
      fromIndex: 2,
      toIndex: 0,
      component: undefined,
      element: undefined,
      itemElement: undefined,
      fromComponent: undefined,
      toComponent: undefined,
      dropInsideItem: false,
    };

    component.reorderLogic(eventMock);

    expect(component.visibleInvisibleSystems[0].label).toEqual('system 3');
    expect(component.visibleInvisibleSystems[1].label).toEqual('system 1');
    expect(component.visibleInvisibleSystems[2].label).toEqual('system 2');
  });

  it('should return true if the order is in the last 3 elements in visibleInvisibleSystems', () => {
    const systems: SystemManagerRowVm[] = [
      {
        label: 'system 1',
        order: '1',
        switchValue: false,
        index: '0',
        shape: 'Conduit',
      },
      {
        label: 'system 2',
        order: '2',
        switchValue: false,
        index: '1',
        shape: 'Conduit',
      },
      {
        label: 'system 3',
        order: '3',
        switchValue: false,
        index: '2',
        shape: 'Conduit',
      },
      {
        label: 'system 4',
        order: '4',
        switchValue: false,
        index: '2',
        shape: 'Conduit',
      },
      {
        label: 'system 5',
        order: '5',
        switchValue: false,
        index: '2',
        shape: 'Conduit',
      }
    ];
    component.allSystemsSelected = true;
    component.visibleInvisibleSystems = systems;

    expect(component.needContextMenuUpward('5')).toBeTruthy();
  });

  it('should return false if the order is not the last element in visibleInvisibleSystems', () => {
    const systems: SystemManagerRowVm[] = [
      {
        label: 'system 1',
        order: '1',
        switchValue: false,
        index: '0',
        shape: 'Conduit',
      },
      {
        label: 'system 2',
        order: '2',
        switchValue: false,
        index: '1',
        shape: 'Conduit',
      },
      {
        label: 'system 3',
        order: '3',
        switchValue: false,
        index: '2',
        shape: 'Conduit',
      }
    ];
    component.allSystemsSelected = true;
    component.visibleInvisibleSystems = systems;

    expect(component.needContextMenuUpward('1')).toBeFalsy();
  });

  it('should return true if the order is the last element in specificMenuSystems', () => {
    const systems: SystemManagerRowVm[] = [
      {
        label: 'system 1',
        order: '1',
        switchValue: false,
        index: '0',
        shape: 'Conduit',
      },
      {
        label: 'system 2',
        order: '2',
        switchValue: false,
        index: '1',
        shape: 'Conduit',
      },
      {
        label: 'system 3',
        order: '3',
        switchValue: false,
        index: '2',
        shape: 'Conduit',
      },
      {
        label: 'system 4',
        order: '4',
        switchValue: false,
        index: '2',
        shape: 'Conduit',
      },
      {
        label: 'system 5',
        order: '5',
        switchValue: false,
        index: '2',
        shape: 'Conduit',
      },
      {
        label: 'system 6',
        order: '6',
        switchValue: false,
        index: '2',
        shape: 'Conduit',
      }
    ];
    component.allSystemsSelected = false;
    component.specificMenuSystems = systems;

    expect(component.needContextMenuUpward('6')).toBeTruthy();
  });

  it('should return false if the order is not the last element in specificMenuSystems', () => {
    const systems: SystemManagerRowVm[] = [
      {
        label: 'system 1',
        order: '1',
        switchValue: false,
        index: '0',
        shape: 'Conduit',
      },
      {
        label: 'system 2',
        order: '2',
        switchValue: false,
        index: '1',
        shape: 'Conduit',
      }
    ];
    component.allSystemsSelected = false;
    component.specificMenuSystems = systems;

    expect(component.needContextMenuUpward('1')).toBeFalsy();
  });

  it('should toggle selected system in visibleInvisibleSystems', () => {
    const systems: SystemManagerRowVm[] = [
      {
        label: 'system 1',
        order: '1',
        switchValue: false,
        index: '0',
        shape: 'Conduit',
        selected: false,
      },
      {
        label: 'system 2',
        order: '2',
        switchValue: false,
        index: '1',
        shape: 'Conduit',
        selected: false,
      },
    ];
    component.allSystemsSelected = true;
    component.visibleInvisibleSystems = systems;

    component.toggleSelected('1');

    expect(component.visibleInvisibleSystems[0].selected).toBeFalsy();
    expect(component.visibleInvisibleSystems[1].selected).toBeTruthy();
  });

  it('should toggle selected system in specificMenuSystems', () => {
    const systems: SystemManagerRowVm[] = [
      {
        label: 'system 1',
        order: '1',
        switchValue: false,
        index: '0',
        shape: 'Conduit',
        selected: false,
      },
      {
        label: 'system 2',
        order: '2',
        switchValue: false,
        index: '1',
        shape: 'Conduit',
        selected: false,
      },
    ];
    component.allSystemsSelected = false;
    component.specificMenuSystems = systems;

    component.toggleSelected('1');

    expect(component.specificMenuSystems[0].selected).toBeFalsy();
    expect(component.specificMenuSystems[1].selected).toBeTruthy();
  });

  it('should set selected and switchValue properties of system in visibleInvisibleSystems to true', () => {
    const systems: SystemManagerRowVm[] = [
      {
        label: 'test',
        order: '1',
        switchValue: false,
        index: '0',
        shape: 'Conduit',
      },
    ];
    component.allSystemsSelected = true;
    component.visibleInvisibleSystems = systems;

    component.onSwitchChange('test');

    expect(component.visibleInvisibleSystems[0].selected).toBeTruthy();
    expect(component.visibleInvisibleSystems[0].switchValue).toBeTruthy();
    expect(component.systemsSwitched).toContain('test');
  });

  it('should remove system from systemsSwitched list', () => {
    const systems: SystemManagerRowVm[] = [
      {
        label: 'test',
        order: '1',
        switchValue: true,
        index: '0',
        shape: 'Conduit',
      },
    ];
    component.systemsSwitched = ['test'];
    component.allSystemsSelected = true;
    component.visibleInvisibleSystems = systems;

    component.onSwitchChange('test');

    expect(component.visibleInvisibleSystems[0].selected).toBeTruthy();
    expect(component.visibleInvisibleSystems[0].switchValue).toBeFalsy();
    expect(component.systemsSwitched).not.toContain('test');
  });

  it('should set selected and switchValue properties of system in specificMenuSystems to false', () => {
    const systems: SystemManagerRowVm[] = [
      {
        label: 'test',
        order: '1',
        switchValue: true,
        index: '0',
        shape: 'Conduit',
      },
    ];
    component.allSystemsSelected = false;
    component.specificMenuSystems = systems;

    component.onSwitchChange('test');

    expect(component.specificMenuSystems[0].selected).toBeTruthy();
    expect(component.specificMenuSystems[0].switchValue).toBeFalsy();
  });

  it('should return "banded-background-selected" when position is odd and row is selected', () => {
    const systems: SystemManagerRowVm[] = [
      {
        label: 'test',
        order: '1',
        switchValue: true,
        index: '1',
        shape: 'Conduit',
      },
    ];
    component.allSystemsSelected = true;
    component.visibleInvisibleSystems = systems;

    const result = component.getRowClass({ index: '1', selected: true });

    expect(result).toBe(GlobalConstants.BANDED_BACKGROUND_SELECTED);
  });

  it('should return "banded-background-unselected" when position is odd and row is not selected', () => {
    const systems: SystemManagerRowVm[] = [
      {
        label: 'test',
        order: '1',
        switchValue: true,
        index: '1',
        shape: 'Conduit',
      },
    ];
    component.allSystemsSelected = true;
    component.visibleInvisibleSystems = systems;

    const result = component.getRowClass({ index: '1', selected: false });

    expect(result).toBe(GlobalConstants.BANDED_BACKGROUND_UNSELECTED);
  });

  it('should return "unbanded-background-selected" when position is even and row is selected', () => {
    const systems: SystemManagerRowVm[] = [
      {
        label: 'test',
        order: '1',
        switchValue: true,
        index: '1',
        shape: 'Conduit',
      },
      {
        label: 'test',
        order: '1',
        switchValue: true,
        index: '2',
        shape: 'Conduit',
      },
    ];
    component.allSystemsSelected = false;
    component.specificMenuSystems = systems;

    const result = component.getRowClass({ index: '2', selected: true });

    expect(result).toBe(GlobalConstants.UNBANDED_BACKGROUND_SELECTED);
  });

  it('should return "unbanded-background-unselected" when position is even and row is not selected', () => {
    const systems: SystemManagerRowVm[] = [
      {
        label: 'test',
        order: '1',
        switchValue: true,
        index: '1',
        shape: 'Conduit',
      },
      {
        label: 'test',
        order: '1',
        switchValue: true,
        index: '2',
        shape: 'Conduit',
      },
    ];
    component.allSystemsSelected = false;
    component.specificMenuSystems = systems;

    const result = component.getRowClass({ index: '2', selected: false });

    expect(result).toBe(GlobalConstants.UNBANDED_BACKGROUND_UNSELECTED);
  });
});
