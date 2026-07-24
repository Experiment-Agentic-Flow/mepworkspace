/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { SystemManagerComponent } from './system-manager.component';
import {
  ISystemManagerFacade,
  SYSTEM_MANAGER_FACADE_TOKEN,
} from '../../../../../data-access/src/lib/domain/facades-models/system-manager-facade-interface';
import { of } from 'rxjs';
import { SystemManagerRowVm } from '../../models/system-manager-row-vm';
import { ContainmentTypes } from '../../../../../../shared/ui/src/lib/enums/containment-items';
import { SystemManagerInfo } from '../../models/system-manager-model';
import { SystemManagerExportReturnCodes } from '../../../../../../shared/ui/src/lib/enums/system-manager-export-return-codes';
import { GlobalConstants } from '../../constants/global-constants';
import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { ChangeDetectorRef, CUSTOM_ELEMENTS_SCHEMA, QueryList, provideZoneChangeDetection } from '@angular/core';
import { SystemManagerRowTemplateComponent } from './system-manager-row-template/system-manager-row-template.component';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { SystemOptionsReturnCodes } from '../../sysque-system-category-options/sysque-system-category-options.component';
import { ReorderEvent } from 'devextreme/ui/sortable';
import { DxButtonComponent, DxListModule, DxMenuComponent } from 'devextreme-angular';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { createDialog } from '../../popup-dialog-factory/popup-dialog.facade';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MockComponent } from 'ng-mocks';
import { SysqueContextMenuModule } from '../../../../../../shared/ui/src/lib/components/sysque-context-menu';
import { SysqueFrameModule } from '../../../../../../shared/ui/src/lib/components/sysque-frame';
import { SysqueTextButtonModule } from '../../../../../../shared/ui/src/lib/components/sysque-text-button';
import { SystemManagerRowTemplateModule } from './system-manager-row-template';
import { AcrylicSurfaceService } from '../../acrylic-surface/acrylic-surface.service';
import { AlertModule } from '../../../../../../shared/ui/src/lib/components/alert';
import { AlertStatus } from '../../../../../../shared/ui/src/lib/components/alert/alert-types';

describe('SystemManagerComponent', () => {
  let component: SystemManagerComponent;
  let fixture: ComponentFixture<SystemManagerComponent>;
  let systemManagerFacade: ISystemManagerFacade;
  let acrylicSurfaceService: jest.Mocked<AcrylicSurfaceService>;
  let event: Event;
  let cd: { detectChanges: jest.Mock };

  beforeEach(() => {
    acrylicSurfaceService = {
      show: jest.fn(),
      hide: jest.fn(),
    } as unknown as jest.Mocked<AcrylicSurfaceService>;

    systemManagerFacade = {
      getVisibleInvisibleSystems: jest.fn().mockReturnValue(of([])),
      onExportClick: jest.fn(),
      onWindowResize: jest.fn(),
      browseFile: jest.fn().mockReturnValue(of('')),
      updateLocalStorage: jest.fn(),
      onSystemManagerItemClick: jest.fn(),
      getState: jest.fn(),
      saveSystemsChanges: jest.fn().mockReturnValue(SystemOptionsReturnCodes.Success),
    };

    TestBed.configureTestingModule({
      declarations: [SystemManagerComponent, MockComponent(DxMenuComponent)],
      imports: [
        CommonModule,
        FormsModule,
        SysqueFrameModule,
        SysqueTextButtonModule,
        AlertModule,
        SysqueContextMenuModule,
        SystemManagerRowTemplateModule,
        DxButtonComponent,
        DxListModule,
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: SYSTEM_MANAGER_FACADE_TOKEN, useValue: systemManagerFacade },
        { provide: AcrylicSurfaceService, useValue: acrylicSurfaceService },
        { provide: ChangeDetectorRef, useValue: cd },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    systemManagerFacade = TestBed.inject(SYSTEM_MANAGER_FACADE_TOKEN);
    fixture = TestBed.createComponent(SystemManagerComponent);
    component = fixture.componentInstance;
    acrylicSurfaceService = TestBed.inject(AcrylicSurfaceService) as jest.Mocked<AcrylicSurfaceService>;
    component.data = new SystemManagerInfo();
    component.visibleInvisibleSystems = [new SystemManagerRowVm('1', 'Shape1', false, 'System1', '1')];
    event = new Event('click');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call systemManagerFacade.getVisibleInvisibleSystems and set listDataSource when ngOnInit is called', () => {
    // Arrange
    const response: SystemInfo[] = [
      {
        id: '1',
        name: 'System 1',
        systemShape: 'test',
        unitType: 'test',
        inVisibility: 'false',
        isHangerEnabled: false,
        isClearance: false,
      },
      {
        id: '2',
        name: 'System 2',
        systemShape: 'test',
        unitType: 'test',
        inVisibility: 'false',
        isHangerEnabled: false,
        isClearance: false,
      },
    ];
    const result: SystemManagerRowVm[] = [
      { label: 'System 1', order: '1', switchValue: false, index: '1', shape: 'test' },
      { label: 'System 2', order: '2', switchValue: false, index: '2', shape: 'test' },
    ];
    const spy = jest.spyOn(systemManagerFacade, 'getVisibleInvisibleSystems').mockReturnValue(of(response));

    // Act
    component.ngOnInit();

    // Assert
    expect(spy).toHaveBeenCalled();
    expect(component.visibleInvisibleSystems).toEqual(result);
  });

  it('should set title to "All Systems" and specificItems to false when item name is "All Systems"', () => {
    // Arrange
    component.visibleInvisibleSystems = [
      { label: 'System1', order: '1', switchValue: true, index: '0', shape: 'Shape1' },
      { label: 'System2', order: '2', switchValue: false, index: '1', shape: 'Shape2' },
      { label: 'System3', order: '3', switchValue: false, index: '2', shape: ContainmentTypes.LadderCableTray },
    ];
    component.systemsSwitched = [
      { label: 'System1', isSwitched: true },
      { label: 'System2', isSwitched: false },
      { label: 'System3', isSwitched: false },
    ];

    // Act
    component.handleItemClick({ itemData: { name: GlobalConstants.AllSystemKey } });

    // Assert
    expect(component.title).toBe(GlobalConstants.AllSystemKey);
    expect(component.specificItems).toBe(false);
    expect(component.selectedItem).toBe(GlobalConstants.AllSystemKey);
  });

  it('should set title to item name and specificItems to true when item name is not "All Systems"', () => {
    // Arrange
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
    component.systemsSwitched = [{ label: 'System1', isSwitched: true }];

    // Act
    component.handleItemClick({ itemData: { name: 'Shape1' } });

    // Assert
    expect(component.title).toBe('Shape1');
    expect(component.specificItems).toBe(true);
    expect(component.specificMenuSystems).toEqual([system]);
    expect(component.selectedItem).toBe('Shape1');
  });

  it('should include systems with shape in ContainmentTypes when item name is "Containment"', () => {
    // Arrange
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
    component.systemsSwitched = [
      { label: 'System1', isSwitched: true },
      { label: 'System2', isSwitched: false },
      { label: 'System3', isSwitched: false },
    ];

    // Act
    component.handleItemClick({ itemData: { name: 'Containment' } });

    // Assert
    expect(component.title).toBe('Containment');
    expect(component.specificItems).toBe(true);
    expect(component.specificMenuSystems).toEqual([system]);
  });

  it('should set specificMenuSystems to empty array when no systems have matching shape', () => {
    // Arrange
    component.visibleInvisibleSystems = [
      { label: 'System1', order: '1', switchValue: false, index: '0', shape: 'Shape1' },
      { label: 'System2', order: '2', switchValue: false, index: '1', shape: 'Shape2' },
      { label: 'System3', order: '3', switchValue: false, index: '2', shape: ContainmentTypes.LadderCableTray },
    ];
    component.systemsSwitched = [
      { label: 'System1', isSwitched: true },
      { label: 'System2', isSwitched: false },
      { label: 'System3', isSwitched: false },
    ];

    // Act
    component.handleSubItemClick(event, 'test');

    // Assert
    expect(component.specificItems).toBe(true);
    expect(component.specificMenuSystems).toEqual([]);
    expect(component.selectedItem).toBe('test');
  });

  it('should add "All Systems" to menuItems', () => {
    // Act
    component.getShapes();

    // Assert
    expect(component.menuItems[0].name).toEqual('All Systems');
  });

  it('should add unique system shapes to menuItems', () => {
    // Arrange
    component.menuItems = [];
    component.visibleInvisibleSystems = [
      new SystemManagerRowVm('System1', 'Shape1'),
      new SystemManagerRowVm('System2', 'Shape2'),
      new SystemManagerRowVm('System3', 'Shape1'),
    ];

    // Act
    component.getShapes();

    // Assert
    const shapeNames = component.menuItems.map((item) => item.name);
    expect(shapeNames).toEqual(['All Systems', 'Shape1', 'Shape2']);
  });

  it('should add containment types as subItems of "Containment"', () => {
    // Arrange
    component.visibleInvisibleSystems = [
      new SystemManagerRowVm('System1', ContainmentTypes.LadderCableTray),
      new SystemManagerRowVm('System2', ContainmentTypes.ChannelCableTray),
    ];

    // Act
    component.getShapes();

    // Assert
    const containmentItem = component.menuItems.find((item) => item.name === 'Containment');
    expect(containmentItem?.subItems).toEqual([ContainmentTypes.LadderCableTray, ContainmentTypes.ChannelCableTray]);
  });

  it('should not add duplicate containment types to "Containment"', () => {
    // Arrange
    component.visibleInvisibleSystems = [
      new SystemManagerRowVm('System1', ContainmentTypes.LadderCableTray),
      new SystemManagerRowVm('System2', ContainmentTypes.LadderCableTray),
    ];

    // Act
    component.getShapes();

    // Assert
    const containmentItem = component.menuItems.find((item) => item.name === 'Containment');
    expect(containmentItem?.subItems).toEqual([ContainmentTypes.LadderCableTray]);
  });

  it('should emit the close event', () => {
    // Arrange
    jest.spyOn(component.close, 'emit');

    // Act
    component.closeWindow();

    // Assert
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should add systemChecked to systemsChecked array when onRowCheckedChange is called', () => {
    // Arrange
    const systems: SystemManagerRowVm[] = [
      {
        label: 'Test System 1',
        order: '1',
        switchValue: false,
        index: '0',
        shape: 'Conduit',
        selected: false,
      },
      {
        label: 'Test System 2',
        order: '2',
        switchValue: false,
        index: '1',
        shape: 'FielfabConduit',
        selected: false,
      },
    ];
    component.allSystemsSelected = false;
    component.visibleInvisibleSystems = JSON.parse(JSON.stringify(systems));
    component.specificMenuSystems = [JSON.parse(JSON.stringify(systems[1]))];
    const label = 'Test System 2';

    // Act
    component.onRowCheckedChange({ label, detail: true });

    // Assert
    expect(component.systemsChecked).toContain(label);
    expect(component.visibleInvisibleSystems[0].selected).toBeFalsy();
    expect(component.visibleInvisibleSystems[1].selected).toBeTruthy();
    expect(component.specificMenuSystems[0].selected).toBeTruthy();
  });

  it('should remove label from systemsChecked array when onRowCheckedChange is called with detail as false', () => {
    // Arrange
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

    // Act
    component.onRowCheckedChange({ label, detail: false });

    // Assert
    expect(component.systemsChecked).not.toContain(label);
    expect(component.visibleInvisibleSystems[0].selected).toBeFalsy();
  });

  it('should set exportButtonClicked to true and return when it is initially false', () => {
    // Arrange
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

    // Act
    component.onExportClick();

    // Assert
    expect(component.exportButtonClicked).toBe(true);
    expect(spy).not.toHaveBeenCalled();
    expect(component.specificMenuSystems[0].selected).toBeFalsy();
  });

  it('should call onExportClick on the facade when exportButtonClicked is true', () => {
    // Arrange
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

    // Act
    component.onExportClick();

    // Assert
    expect(spy).toHaveBeenCalled();
    expect(component.visibleInvisibleSystems[0].selected).toBeFalsy();
  });

  it('should call showAlert with success message when export is successful', () => {
    // Arrange
    component.exportButtonClicked = true;
    jest.spyOn(systemManagerFacade, 'onExportClick').mockReturnValue(of(SystemManagerExportReturnCodes.Success));
    component.showAlert = jest.fn();

    // Act
    component.onExportClick();

    // Assert
    expect(component.showAlert).toHaveBeenCalledWith(GlobalConstants.SystemExportSuccess, AlertStatus.Success);
  });

  it('should call showAlert with warning message when export is not successful', () => {
    // Arrange
    component.exportButtonClicked = true;
    jest
      .spyOn(systemManagerFacade, 'onExportClick')
      .mockReturnValue(of(SystemManagerExportReturnCodes.NotSysQueSystem));
    component.showAlert = jest.fn();

    // Act
    component.onExportClick();

    // Assert
    expect(component.showAlert).toHaveBeenCalledWith(GlobalConstants.NoSysQueSystem, AlertStatus.Warning);
  });

  it('should set exportButtonClicked to false when onCancelRequestClick is called', () => {
    // Arrange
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

    // Act
    component.onCancelRequestClick();

    // Assert
    expect(component.exportButtonClicked).toBe(false);
    expect(component.visibleInvisibleSystems[0].selected).toBeFalsy();
  });

  it('should set isChecked to true when onCheckboxChange is called with event.target.checked as true', () => {
    // Arrange
    const event = { target: { checked: true } } as unknown as Event;

    // Act
    component.onCheckboxChange(event as unknown as Event);

    // Assert
    expect(component.isChecked).toBe(true);
  });

  it('should set isChecked to false when onCheckboxChange is called with event.target.checked as false', () => {
    // Arrange
    const event = { target: { checked: false } } as unknown as Event;

    // Act
    component.onCheckboxChange(event as unknown as Event);

    // Assert
    expect(component.isChecked).toBe(false);
  });

  it('should call onWindowResize on the facade with nonAlertHeight and set height and warningMessage when onDismissClick is called', () => {
    // Arrange
    component.nonAlertHeight = 100;
    const spy = jest.spyOn(systemManagerFacade, 'onWindowResize');

    // Act
    component.onDismissClick();

    // Assert
    expect(spy).toHaveBeenCalledWith(component.nonAlertHeight);
    expect(component.warningMessage).toBe('');
  });

  it('should call onWindowResize on the facade with alertHeight and set height and warningMessage when showAlert is called', fakeAsync(() => {
    // Arrange
    const spy = jest.spyOn(systemManagerFacade, 'onWindowResize');
    const message = 'Test Message';
    component.alertHeight = 200;

    // Act
    component.showAlert(message, AlertStatus.Warning);

    // Assert
    expect(component.warningMessage).toBe(message);

    tick(5000);

    expect(spy).toHaveBeenCalledWith(component.alertHeight);
    expect(component.warningMessage).toBe('');
    expect(component.alertStatus).toBe(AlertStatus.Warning);
  }));

  it('should return add button object with the correct properties', () => {
    // Arrange
    component.data = new SystemManagerInfo();
    component.data.addButton = 'Add Button';

    // Act
    const button = component.addButtonValues;

    // Assert
    expect(button.name).toBe(component.data.addButton);
    expect(button.width).toBe('100%');
    expect(button.isBordered).toBeTruthy();
    expect(button.imageSrc).toBe('assets/img/slide_add.png');
    expect(typeof button.click).toBe('function');
  });

  it('should return export systems button object with the correct properties', () => {
    // Arrange
    component.data = new SystemManagerInfo();
    component.data.exportButton = 'Export Systems';

    // Act
    const button = component.exportSystemsButtonValues;

    // Assert
    expect(button.name).toBe(component.data.exportButton);
    expect(button.width).toBe('100%');
    expect(button.imageSrc).toBe('assets/img/export_system_icon.png');
    expect(typeof button.click).toBe('function');
  });

  it('should return cancel request button object with the correct properties', () => {
    // Arrange
    component.data = new SystemManagerInfo();
    component.data.cancelRequestButton = 'Cancel Request';

    // Act
    const button = component.cancelRequestButtonValues;

    // Assert
    expect(button.name).toBe(component.data.cancelRequestButton);
    expect(button.width).toBe('100%');
    expect(button.imageSrc).toBe('assets/img/export_system_icon.png');
    expect(typeof button.click).toBe('function');
  });

  it('should return import systems button object with the correct properties', () => {
    // Arrange
    component.data = new SystemManagerInfo();
    component.data.importButton = 'Import systems';

    // Act
    const button = component.importSystemsButtonValues;

    // Assert
    expect(button.name).toBe(component.data.importButton);
    expect(button.width).toBe('30%');
    expect(button.imageSrc).toBe('assets/img/import_system_icon.png');
    expect(typeof button.click).toBe('function');
  });

  it('should not proceed if an invalid file is selected', () => {
    const invalidFileSelectionCode =
      SystemManagerExportReturnCodes[SystemManagerExportReturnCodes.InvalidFileSelection];
    (systemManagerFacade.browseFile as jest.Mock).mockReturnValue(of(invalidFileSelectionCode));

    component.onImportClick();

    expect(systemManagerFacade.updateLocalStorage).not.toHaveBeenCalledWith(
      GlobalConstants.IMPORT_SYSTEMS_FILE,
      component.filePath
    );
    expect(systemManagerFacade.onSystemManagerItemClick).not.toHaveBeenCalled();
  });

  it('should show a warning if a file with an invalid extension is selected', () => {
    const invalidFilePath = 'path/to/invalid_file.txt';
    const spy = jest.spyOn(component, 'showAlert');
    jest
      .spyOn(systemManagerFacade, 'browseFile')
      .mockImplementation(() => of('first_value_to_be_skipped', invalidFilePath));

    component.onImportClick();

    expect(spy).toHaveBeenCalledWith('Please select a valid SYSELECTRICAL file', AlertStatus.Warning);
    expect(systemManagerFacade.updateLocalStorage).not.toHaveBeenCalledWith(
      GlobalConstants.IMPORT_SYSTEMS_FILE,
      component.filePath
    );
  });

  it('should proceed with a valid .SYSELECTRICAL file', () => {
    const validFilePath = 'path/to/valid_file.SYSELECTRICAL';
    jest
      .spyOn(systemManagerFacade, 'browseFile')
      .mockImplementation(() => of('first_value_to_be_skipped', validFilePath));

    component.onImportClick();

    expect(systemManagerFacade.updateLocalStorage).toHaveBeenCalledWith(
      GlobalConstants.IMPORT_SYSTEMS_FILE,
      validFilePath
    );
    expect(systemManagerFacade.onSystemManagerItemClick).toHaveBeenCalled();
  });

  it('should return early if event is null or undefined', () => {
    // Arrange
    const spy = jest.spyOn(systemManagerFacade, 'getVisibleInvisibleSystems');
    spy.mockClear();

    // Act
    component.storageEventListener(null);

    // Assert
    expect(spy).not.toHaveBeenCalled();
  });

  it('should call getVisibleInvisibleSystems if event.key is IMPORT_SYSTEMS_SUCCESS', () => {
    // Arrange
    const spy = jest.spyOn(systemManagerFacade, 'getVisibleInvisibleSystems');
    const event = { key: GlobalConstants.IMPORT_SYSTEMS_SUCCESS } as StorageEvent;

    // Act
    component.storageEventListener(event);

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should not call getVisibleInvisibleSystems if event.key is not IMPORT_SYSTEMS_SUCCESS', () => {
    // Arrange
    const spy = jest.spyOn(systemManagerFacade, 'getVisibleInvisibleSystems');
    spy.mockClear();
    const event = { key: 'someOtherKey' } as StorageEvent;

    // Act
    component.storageEventListener(event);

    // Assert
    expect(spy).not.toHaveBeenCalled();
  });

  it('should update visibleInvisibleSystems when storageEventListener is called with SYSTEM_DELETED_SUCCESS', () => {
    // Arrange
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

    // Act
    component.storageEventListener(event);

    // Assert
    expect(component.visibleInvisibleSystems.length).toEqual(1);
    expect(component.visibleInvisibleSystems[0].label).toEqual('testSystem1');
    expect(component.specificMenuSystems.length).toEqual(1);
    expect(component.specificMenuSystems[0].label).toEqual('testSystem2');
  });

  it('should hide context menus of all row templates except the one with the given label', () => {
    // Arrange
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

    // Act
    component.handleContextMenuVisibility('label1');

    // Assert
    expect(rowTemplate1.contextMenu.hideContextMenu).not.toHaveBeenCalled();
    expect(rowTemplate2.contextMenu.hideContextMenu).toHaveBeenCalled();
    expect(component.visibleInvisibleSystems[0].selected).toBeTruthy();
  });

  it('should maintain row selection despite context menu state', () => {
    // Arrange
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

    // Act
    component.handleContextMenuVisibility('label1');

    // Assert
    expect(component.visibleInvisibleSystems[0].selected).toBeTruthy();
  });

  it('should call updateLocalStorage and onSystemManagerItemClick when deleteSystem is called', () => {
    // Arrange
    const item = 'testItem';
    const state: SysqueElectricalState = {
      selectedSystem: '',
      systemList: [],
      categoryList: [],
      fittingList: [],
      selectedCategory: '',
      checkBoxConfigs: [],
      isHangerNeeded: false,
      isCableTrayClearanceNeeded: false,
      showCategoryList: false,
      showAddFittingBtn: false,
      onlyFittingProcess: false,
      processingEnabled: undefined,
      showNonStandard: undefined,
      cableTrayNumberText: [],
      projectName: '',
      projectAndPanelName: [],
      wirefillSpec: '',
      panelName: '',
      releaseVersion: '',
      isLicenseValid: false,
    };
    const dialogRoute = 'dialog/delete-system-dialog';
    const sysquePopupConfig = { width: 505, height: 225 };

    jest.spyOn(systemManagerFacade, 'getState').mockReturnValue(state);
    jest.spyOn(systemManagerFacade, 'updateLocalStorage');
    jest.spyOn(systemManagerFacade, 'onSystemManagerItemClick');

    // Act
    component.deleteSystemLogic(item);

    // Assert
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
    // Arrange
    const item = 'testItem';
    const state: SysqueElectricalState = {
      selectedSystem: '',
      systemList: [],
      categoryList: [],
      fittingList: [],
      selectedCategory: '',
      checkBoxConfigs: [],
      isHangerNeeded: false,
      isCableTrayClearanceNeeded: false,
      showCategoryList: false,
      showAddFittingBtn: false,
      onlyFittingProcess: false,
      processingEnabled: undefined,
      showNonStandard: undefined,
      cableTrayNumberText: [],
      projectName: '',
      projectAndPanelName: [],
      wirefillSpec: '',
      panelName: '',
      releaseVersion: '',
      isLicenseValid: false,
    };
    const dialogRoute = 'dialog/rename-system-dialog';
    const sysquePopupConfig = { width: 505, height: 240 };

    jest.spyOn(systemManagerFacade, 'getState').mockReturnValue(state);
    jest.spyOn(systemManagerFacade, 'updateLocalStorage');
    jest.spyOn(systemManagerFacade, 'onSystemManagerItemClick');

    // Act
    component.renameSystem(item);

    // Assert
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
    // Arrange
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
        shape: 'Conduit',
      },
    ];
    component.allSystemsSelected = false;

    // Act
    component.storageEventListener(event);

    // Assert
    expect(component.specificMenuSystems[0].label).toEqual(systems[0].name);
  });

  it('should call updateLocalStorage and onSystemManagerItemClick when duplicateSystem is called', () => {
    // Arrange
    const item = 'testItem';
    const state: SysqueElectricalState = {
      selectedSystem: '',
      systemList: [],
      categoryList: [],
      fittingList: [],
      selectedCategory: '',
      checkBoxConfigs: [],
      isHangerNeeded: false,
      isCableTrayClearanceNeeded: false,
      showCategoryList: false,
      showAddFittingBtn: false,
      onlyFittingProcess: false,
      processingEnabled: undefined,
      showNonStandard: undefined,
      cableTrayNumberText: [],
      projectName: '',
      projectAndPanelName: [],
      wirefillSpec: '',
      panelName: '',
      releaseVersion: '',
      isLicenseValid: false,
    };
    const dialogRoute = 'dialog/duplicate-system-dialog';
    const sysquePopupConfig = { width: 505, height: 240 };

    jest.spyOn(systemManagerFacade, 'getState').mockReturnValue(state);
    jest.spyOn(systemManagerFacade, 'updateLocalStorage');
    jest.spyOn(systemManagerFacade, 'onSystemManagerItemClick');

    // Act
    component.duplicateSystem(item);

    // Assert
    expect(systemManagerFacade.updateLocalStorage).toHaveBeenCalledWith(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY, {
      ...state,
      selectedSystem: item,
      selectedCategory: undefined,
    });
    expect(systemManagerFacade.onSystemManagerItemClick).toHaveBeenCalledWith(
      dialogRoute,
      sysquePopupConfig.width,
      sysquePopupConfig.height
    );
  });

  it('should call updateLocalStorage and onSystemManagerItemClick when setComponentPriority is called', () => {
    // Arrange
    const item = 'testItem';
    const state: SysqueElectricalState = {
      selectedSystem: '',
      systemList: [],
      categoryList: [],
      fittingList: [],
      selectedCategory: '',
      checkBoxConfigs: [],
      isHangerNeeded: false,
      isCableTrayClearanceNeeded: false,
      showCategoryList: false,
      showAddFittingBtn: false,
      onlyFittingProcess: false,
      processingEnabled: undefined,
      showNonStandard: undefined,
      cableTrayNumberText: [],
      projectName: '',
      projectAndPanelName: [],
      wirefillSpec: '',
      panelName: '',
      releaseVersion: '',
      isLicenseValid: false,
    };
    const dialogRoute = 'dialog/fitting-prioritization-dialog';
    const sysquePopupConfig = { width: 450, height: 712 };

    jest.spyOn(systemManagerFacade, 'getState').mockReturnValue(state);
    jest.spyOn(systemManagerFacade, 'updateLocalStorage');
    jest.spyOn(systemManagerFacade, 'onSystemManagerItemClick');

    // Act
    component.setComponentPriority(item);

    // Assert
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
    // Arrange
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
    component.allSystemsSelected = false;

    // Act
    component.storageEventListener(event);

    // Assert
    expect(component.specificMenuSystems.length).toEqual(2);
    expect(component.specificMenuSystems[0].label).toEqual(systems[0].name);
    expect(component.specificMenuSystems[1].label).toEqual(systems[1].name);
  });

  it('should discard changes for systems list', () => {
    // Arrange
    const systems: SystemInfo[] = [
      {
        name: 'system 1',
        unitType: '',
        id: '10',
        inVisibility: 'True',
        systemShape: 'Conduit',
        isHangerEnabled: false,
        isClearance: false,
      },
      {
        name: 'system 2',
        unitType: '',
        id: '20',
        inVisibility: 'True',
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

    // Act
    component.onDiscardChangesClick();

    // Assert
    expect(component.visibleInvisibleSystems[0].order).toEqual('1');
    expect(component.visibleInvisibleSystems[1].order).toEqual('2');
    expect(component.visibleInvisibleSystems[0].selected).toBeFalsy();
    expect(component.visibleInvisibleSystems[1].selected).toBeFalsy();
    expect(component.visibleInvisibleSystems[0].switchValue).toBeTruthy();
    expect(component.visibleInvisibleSystems[1].switchValue).toBeTruthy();
  });

  it('should return saveSystemsChanges Success ', () => {
    // Arrange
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
    jest.spyOn(systemManagerFacade, 'saveSystemsChanges').mockReturnValue(of(SystemOptionsReturnCodes.Success));
    jest.spyOn(component, 'showAlert');

    // Act
    component.onSaveChangesClick();

    // Assert
    expect(component.showAlert).toHaveBeenCalledWith(GlobalConstants.ChangesSaveSuccessfully, AlertStatus.Success);
    expect(component.visibleInvisibleSystems[0].selected).toBeFalsy();
  });

  it('should return saveSystemsChanges Failed ', () => {
    // Arrange
    component.visibleInvisibleSystems = [
      {
        label: 'system 1',
        order: '1',
        switchValue: false,
        index: '',
        shape: 'Conduit',
      },
    ];
    jest.spyOn(systemManagerFacade, 'saveSystemsChanges').mockReturnValue(of(SystemOptionsReturnCodes.Failed));
    jest.spyOn(component, 'showAlert');

    // Act
    component.onSaveChangesClick();

    // Assert
    expect(component.showAlert).toHaveBeenCalledWith(GlobalConstants.ReorderingSystemsFailed, AlertStatus.Warning);
  });

  it('should set isSearcing value to true when search event is emitted', () => {
    // Arrange
    const event = { fullName: 'searchValue', value: 'abc' } as any;

    // Act
    component.handleSearch(event);

    // Assert
    expect(component.isSearching).toBeTruthy();
  });

  it('should set draggedItemIndex on drag start', () => {
    // Arrange
    const mockEvent = { fromIndex: 2 } as any;
    const rowTemplates = new QueryList<SystemManagerRowTemplateComponent>();
    const rowTemplate1 = new SystemManagerRowTemplateComponent();
    const rowTemplate2 = new SystemManagerRowTemplateComponent();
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

    // Act
    component.onDragStart(mockEvent);

    // Assert
    expect(component.draggedItemIndex).toBe(2);
    expect(rowTemplate1.contextMenu.hideContextMenu).toHaveBeenCalled();
    expect(rowTemplate2.contextMenu.hideContextMenu).toHaveBeenCalled();
  });

  it('should do nothing if start position is same with end position', () => {
    // Arrange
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
    component.allSystemsSelected = true;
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
    component.draggedItemIndex = 2;

    // Act
    component.reorderLogic(eventMock);

    // Assert
    expect(component.draggedItemIndex).toBeNull();
    expect(component.visibleInvisibleSystems).toEqual(systems);
  });

  it('should call dragAndDropFromTopToBottom when startIndex is less than endIndex', () => {
    // Arrange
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

    // Act
    component.reorderLogic(eventMock);

    // Assert
    expect(component.visibleInvisibleSystems[0].label).toEqual('system 2');
    expect(component.visibleInvisibleSystems[1].label).toEqual('system 3');
    expect(component.visibleInvisibleSystems[2].label).toEqual('system 1');
  });

  it('should call dragAndDropFromBottomToTop when startIndex is greater than endIndex', () => {
    // Arrange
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

    // Act
    component.reorderLogic(eventMock);

    // Assert
    expect(component.visibleInvisibleSystems[0].label).toEqual('system 3');
    expect(component.visibleInvisibleSystems[1].label).toEqual('system 1');
    expect(component.visibleInvisibleSystems[2].label).toEqual('system 2');
  });

  it('should return true if the order is in the last 3 elements in visibleInvisibleSystems', () => {
    // Arrange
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
    ];
    component.allSystemsSelected = true;
    component.visibleInvisibleSystems = systems;

    // Assert
    expect(component.needContextMenuUpward('5')).toBeTruthy();
  });

  it('should return false if the order is not the last element in visibleInvisibleSystems', () => {
    // Arrange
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
    component.allSystemsSelected = true;
    component.visibleInvisibleSystems = systems;

    // Assert
    expect(component.needContextMenuUpward('1')).toBeFalsy();
  });

  it('should return true if the order is the last element in specificMenuSystems', () => {
    // Arrange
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
      },
    ];
    component.allSystemsSelected = false;
    component.specificMenuSystems = systems;

    // Assert
    expect(component.needContextMenuUpward('6')).toBeTruthy();
  });

  it('should return false if the order is not the last element in specificMenuSystems', () => {
    // Arrange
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
    ];
    component.allSystemsSelected = false;
    component.specificMenuSystems = systems;

    // Assert
    expect(component.needContextMenuUpward('1')).toBeFalsy();
  });

  it('should toggle selected system in visibleInvisibleSystems', () => {
    // Arrange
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

    // Act
    component.toggleSelected('1');

    // Assert
    expect(component.visibleInvisibleSystems[0].selected).toBeFalsy();
    expect(component.visibleInvisibleSystems[1].selected).toBeTruthy();
  });

  it('should toggle selected system in specificMenuSystems', () => {
    // Arrange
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

    // Act
    component.toggleSelected('1');

    // Assert
    expect(component.specificMenuSystems[0].selected).toBeFalsy();
    expect(component.specificMenuSystems[1].selected).toBeTruthy();
  });

  it('should set selected and switchValue properties of system in visibleInvisibleSystems to true', () => {
    // Arrange
    const systems: SystemManagerRowVm[] = [
      {
        label: 'test',
        order: '1',
        switchValue: false,
        index: '0',
        shape: 'Conduit',
        selected: true,
      },
    ];
    component.systemsSwitched = [{ label: 'test', isSwitched: false }];
    component.allSystemsSelected = true;
    component.visibleInvisibleSystems = systems;

    // Act
    component.onSwitchChange('test');

    // Assert
    expect(component.visibleInvisibleSystems[0].selected).toBeFalsy();
    expect(component.visibleInvisibleSystems[0].switchValue).toBeTruthy();
    expect(component.systemsSwitched.length).toBe(1);
    expect(component.systemsSwitched[0].isSwitched).toBeTruthy();
    expect(component.systemsSwitched[0].label).toBe('test');
  });

  it('should remove system from systemsSwitched list', () => {
    // Arrange
    const systems: SystemManagerRowVm[] = [
      {
        label: 'test',
        order: '1',
        switchValue: true,
        index: '0',
        shape: 'Conduit',
        selected: true,
      },
    ];
    component.systemsSwitched = [{ label: 'test', isSwitched: true }];
    component.allSystemsSelected = true;
    component.visibleInvisibleSystems = systems;

    // Act
    component.onSwitchChange('test');

    // Assert
    expect(component.visibleInvisibleSystems[0].selected).toBeFalsy();
    expect(component.visibleInvisibleSystems[0].switchValue).toBeFalsy();
    expect(component.systemsSwitched).not.toContain('test');
  });

  it('should set selected and switchValue properties of system in specificMenuSystems to false', () => {
    // Arrange
    const systems: SystemManagerRowVm[] = [
      {
        label: 'test',
        order: '1',
        switchValue: true,
        index: '0',
        shape: 'Conduit',
        selected: true,
      },
    ];
    component.systemsSwitched = [{ label: 'test', isSwitched: true }];
    component.allSystemsSelected = false;
    component.visibleInvisibleSystems = JSON.parse(JSON.stringify(systems));
    component.specificMenuSystems = JSON.parse(JSON.stringify(systems));

    // Act
    component.onSwitchChange('test');

    // Assert
    expect(component.visibleInvisibleSystems[0].selected).toBeFalsy();
    expect(component.visibleInvisibleSystems[0].switchValue).toBeFalsy();
    expect(component.specificMenuSystems[0].selected).toBeFalsy();
    expect(component.specificMenuSystems[0].switchValue).toBeFalsy();
  });

  it('should return "banded-background-selected" when position is odd and row is selected', () => {
    // Arrange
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

    // Act
    const result = component.getRowClass({ order: '1', selected: true });

    // Assert
    expect(result).toBe(GlobalConstants.BANDED_BACKGROUND_SELECTED);
  });

  it('should return "banded-background-unselected" when position is odd and row is not selected', () => {
    // Arrange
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

    // Act
    const result = component.getRowClass({ order: '1', selected: false });

    // Assert
    expect(result).toBe(GlobalConstants.BANDED_BACKGROUND_UNSELECTED);
  });

  it('should return "unbanded-background-selected" when position is even and row is selected', () => {
    // Arrange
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
        order: '2',
        switchValue: true,
        index: '2',
        shape: 'Conduit',
      },
    ];
    component.allSystemsSelected = false;
    component.specificMenuSystems = systems;

    // Act
    const result = component.getRowClass({ order: '2', selected: true });

    // Assert
    expect(result).toBe(GlobalConstants.UNBANDED_BACKGROUND_SELECTED);
  });

  it('should return "unbanded-background-unselected" when position is even and row is not selected', () => {
    // Arrange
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
        order: '2',
        switchValue: true,
        index: '2',
        shape: 'Conduit',
      },
    ];
    component.allSystemsSelected = false;
    component.specificMenuSystems = systems;

    // Act
    const result = component.getRowClass({ order: '2', selected: false });

    // Assert
    expect(result).toBe(GlobalConstants.UNBANDED_BACKGROUND_UNSELECTED);
  });

  it('should handle Add System', () => {
    // Arrange
    const sysquePopupConfig = new SysquePopupConfig();
    createDialog(sysquePopupConfig, GlobalConstants.CREATE_SYSTEM_NAME_DIALOG);

    // Act
    component.onAddSystemClicked();

    // Assert
    expect(systemManagerFacade.onSystemManagerItemClick).toHaveBeenCalledWith(
      'dialog/create-system-dialog',
      sysquePopupConfig.width,
      sysquePopupConfig.height
    );
  });

  it('should call getVisibleInvisibleSystems if event.key is SYSTEM_CREATION_SUCCESS', () => {
    // Arrange
    const event = { key: GlobalConstants.SYSTEM_CREATION_SUCCESS } as StorageEvent;
    const spy = jest.spyOn(systemManagerFacade, 'getVisibleInvisibleSystems');

    // Act
    component.storageEventListener(event);

    // Assert
    expect(spy).toHaveBeenCalled();
  });
});
