/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ManageModeSrcPanelFrameComponent } from './manage-mode-src-panel-frame.component';
import { of } from 'rxjs';
import { GlobalConstants } from '../../constants/global-constants';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { MANAGE_MODE_PANEL_FRAME_FACADE_TOKEN } from '../../../../../data-access/src/lib/domain/facades-models/manage-mode-panel-frame-facade-interface';
import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { createDialog } from '../../popup-dialog-factory/popup-dialog.facade';
import { Item } from '../../../../../data-access/src/lib/domain/item';
import { DxContextMenuComponent } from 'devextreme-angular/ui/context-menu';
import { CUSTOM_ELEMENTS_SCHEMA, QueryList, ChangeDetectorRef } from '@angular/core';
import { ImageDescriptionType } from '../../../../../../shared/ui/src/lib/enums/image-description-type';
import { SysQueContextMenuComponent } from '../../../../../../shared/ui/src/lib/components/sysque-context-menu/sysque-context-menu.component';
import { TabDescription } from '../../../../../data-access/src/lib/domain/tab-description';
import { SysQueStateService } from '../../../../../utils/src/lib/sysque-electrical-state/sysque-elecrical-state.service';
import { SysQueCopyPasteService } from '../../../../../utils/src/lib/sysque-copy-paste/sysque-copy-paste.service';
import { SystemInfo } from '../../../../../data-access/src/lib/domain/system-info';

describe('ManageModeSrcPanelFrameComponent', () => {
  let component: ManageModeSrcPanelFrameComponent;
  let facade: any;
  let electricalStateService = <SysQueStateService>(<unknown>{
    updateSrcProperty: jest.fn(),
    setManageSrcState: jest.fn(),
  });
  let fixture: ComponentFixture<ManageModeSrcPanelFrameComponent>;
  let cdr = {
    detectChanges: jest.fn(),
  };
  let copyPasteService = new SysQueCopyPasteService();
  copyPasteService.setCopiedItemsList = jest.fn();
  copyPasteService.copiedItemsList$ = of([]);
  beforeEach(() => {
    facade = {
      getManageModeSourceState: jest.fn().mockReturnValue(new SysqueElectricalState()),
      getManageModeDestinationState: jest.fn().mockReturnValue(new SysqueElectricalState()),
      notifyGetCategoryListAction: jest.fn().mockReturnValue(of([])),
      notifyGetFittingsListAction: jest.fn().mockReturnValue([]),
      sendPopupRoutingAction: jest.fn(),
      updateLocalStorage: jest.fn(),
      updateSystemList: jest.fn().mockReturnValue(of([])),
      selectSystems: jest.fn().mockReturnValue(of([])),
      getFittings: jest.fn().mockReturnValue(of([])),
      getLocalStorageUpdateForCopiedItems: jest.fn().mockReturnValue([]),
    };

    TestBed.configureTestingModule({
      declarations: [ManageModeSrcPanelFrameComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: MANAGE_MODE_PANEL_FRAME_FACADE_TOKEN, useValue: facade },
        { provide: ChangeDetectorRef, useValue: cdr },
        { provide: SysQueCopyPasteService, useValue: copyPasteService },
      ],
    });
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ManageModeSrcPanelFrameComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  const item1: Item = {
    descriptionInstance: 'Test Description',
    descriptionType: 'Test Description Type',
    angle: '45',
    connectors: '2',
    displayPosition: 'Test Position',
    manufacturer: 'Test Manufacturer',
    sizeRange: 'Test Size Range',
    serviceTypeColor: 'Test Service Color',
    shape: 'Test Shape',
    serviceType: 'Test Service Type',
    leadLength: '5',
    bendRadius: '2',
    id: '123',
    isDefault: false,
    image: '',
    isDisabled: false,
    tooltipItems: [],
    lengthTooltip: '10',
    name: 'Test Name',
    fittingType: 'Elbow',
    category: 'Test Category',
    unit: '',
    spacing: '',
    distFromFittings: '',
    distFromCouplings: '',
    distFromBeam: '',
    diameter: '',
    depth: '',
    width: '',
    errorRodLength: '',
    errorHangerColor: '',
    rodDiameter: '',
    noOverride: false,
    tooltipVisible: true,
    itemType: '',
    isEditViewSettings: false,
    isHanger: '',
    isSysQueConnectOn: false,
    offsetType: '',
    bendType: '',
    specId: '',
    defaultFor: '',
    position: '',
    imageDescriptionType: ImageDescriptionType.INN,
    itemPath: '',
    centerRadius: '',
    height: '',
    fullPath: ''
  };

  it('should initialize state on ngOnInit', () => {
    const spy = jest.spyOn(component, 'clearFittingsAndCategories');

    component.ngOnInit();

    expect(spy).toHaveBeenCalled();
  });

  it('should add storage event listener on ngOnInit', () => {
    const addEventListenerSpy = jest.spyOn(window, 'addEventListener');

    component.ngOnInit();

    expect(addEventListenerSpy).toHaveBeenCalledWith(GlobalConstants.STORAGE, expect.any(Function));
  });

  it('should call storageEventListener when storage event is triggered', () => {
    const mockEvent = new StorageEvent(GlobalConstants.STORAGE);
    const storageEventListenerSpy = jest.spyOn(component, 'storageEventListener');

    component.ngOnInit();
    window.dispatchEvent(mockEvent);

    expect(storageEventListenerSpy).toHaveBeenCalledWith(mockEvent);
  });

  it('should close all other context menus on context menu showing', () => {
    const contextMenu1 = { visible: true };
    const contextMenu2 = { visible: true };

    const contextMenus = new QueryList<DxContextMenuComponent>();
    contextMenus.reset([contextMenu1, contextMenu2] as DxContextMenuComponent[]);

    component.contextMenus = contextMenus;

    component.onContextMenuShowing({ component: contextMenu1 });

    expect(contextMenu1.visible).toBe(true);
    expect(contextMenu2.visible).toBe(false);
  });

  it('should not handle value change', () => {
    component.onValueChanged({ value: undefined, event: undefined });

    expect(component.system).toEqual('');
  });

  it('should set default category and fitting list', (done) => {
    const mockCategories = [{ tabName: 'test', tabType: 'test', isCustomContent: 'true' }];
    const mockFittings = [];
    component.categoryList$ = of(mockCategories);
    facade.getFittings = jest.fn().mockReturnValue(of(mockFittings));
  
    component.setDefaultCategoryAndFittingList();
  
    setTimeout(() => {
      expect(component.defaultCategory).toEqual(mockCategories[0].tabName);
      expect(component.state.selectedCategory).toEqual(mockCategories[0].tabName);
      expect(facade.getFittings).toHaveBeenCalledWith(component.state.selectedSystem, component.state.selectedCategory);
      component.fittingList$.subscribe(fittingList => {
        expect(fittingList).toEqual(mockFittings);
        done();
      });
    });
  });

  it('should handle category change', () => {
    const testValue = 'testValue';
    jest.spyOn(facade, 'notifyGetFittingsListAction').mockReturnValue(of({item1}));
    component.onCategoryChanged({ value: testValue, event: { key: 'test' } });
    expect(facade.notifyGetFittingsListAction).toHaveBeenCalledWith(component.state.selectedSystem, testValue);
  });

  it('should handle context menu item', () => {
    component.handleContextMenuItem('Create System');

    expect(facade.sendPopupRoutingAction).toHaveBeenCalledWith(
      GlobalConstants.CREATE_SYSTEM_NAME_DIALOG,
      expect.any(Number),
      expect.any(Number)
    );
  });

  it('should handle storage event', () => {
    const testEvent = new StorageEvent('storage', {
      key: GlobalConstants.MANAGE_MODE_SOURCE_SYSTEM_STATE,
      newValue: JSON.stringify(new SysqueElectricalState()),
    });

    component.storageEventListener(testEvent);

    expect(component.state).toEqual(new SysqueElectricalState());
  });

  it('should initialize systemInfo$ ngOnInit', () => {
    const testSystemList = [];
    component.state.systemList = testSystemList;

    component.ngOnInit();

    component.systemInfo$.subscribe((value) => {
      expect(value).toEqual(testSystemList);
    });
  });

  it('should initialize categoryList$ onInit', () => {
    const testCategoryList = [];
    jest.spyOn(component.facade, 'getFittings').mockReturnValue(of([]));
    component.state.categoryList = testCategoryList;

    component.ngOnInit();

    component.categoryList$.subscribe((value) => {
      expect(value).toEqual(testCategoryList);
    });
  });

  it('should initialize fittingList on ngOnInit', () => {
    const testFittingList = [];
    jest.spyOn(component.facade, 'getFittings').mockReturnValue(of(testFittingList));
    component.state.fittingList = testFittingList;

    component.ngOnInit();

    expect(component.fittingList).toEqual(testFittingList);
  });

  it('should initialize fittingList$ on ngOnInit', () => {
    const testFittingList = [];
    jest.spyOn(component.facade, 'getFittings').mockReturnValue(of(testFittingList));
    component.state.fittingList = testFittingList;

    component.ngOnInit();

    component.fittingList$.subscribe((value) => {
      expect(value).toEqual(testFittingList);
    });
  });

  it('should handle "Create System" context menu item', () => {
    const sysquePopupConfig = new SysquePopupConfig();
    createDialog(sysquePopupConfig, GlobalConstants.CREATE_SYSTEM_NAME_DIALOG);

    component.handleContextMenuItem(GlobalConstants.CreateSystem);

    expect(facade.sendPopupRoutingAction).toHaveBeenCalledWith(
      GlobalConstants.CREATE_SYSTEM_NAME_DIALOG,
      sysquePopupConfig.width,
      sysquePopupConfig.height
    );
  });

  it('should handle "Rename System" context menu item', () => {
    const sysquePopupConfig = new SysquePopupConfig();
    createDialog(sysquePopupConfig, GlobalConstants.RENAME_SYSTEM_NAME_DIALOG);

    component.handleContextMenuItem(GlobalConstants.RenameSystem);

    expect(facade.sendPopupRoutingAction).toHaveBeenCalledWith(
      GlobalConstants.RENAME_SYSTEM_NAME_DIALOG,
      sysquePopupConfig.width,
      sysquePopupConfig.height
    );
  });

  it('should handle "Delete System" context menu item', () => {
    const sysquePopupConfig = new SysquePopupConfig();
    createDialog(sysquePopupConfig, GlobalConstants.DELETE_SYSTEM_NAME_DIALOG);

    component.handleContextMenuItem(GlobalConstants.DeleteSystem);

    expect(facade.sendPopupRoutingAction).toHaveBeenCalledWith(
      GlobalConstants.DELETE_SYSTEM_NAME_DIALOG,
      sysquePopupConfig.width,
      sysquePopupConfig.height
    );
  });

  it('should not handle unknown context menu item', () => {
    component.handleContextMenuItem('Unknown Item');

    expect(facade.sendPopupRoutingAction).not.toHaveBeenCalled();
  });

  it('should select last system in the list if key is SYSTEM_CREATION_SUCCESS', () => {
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.SYSTEM_CREATION_SUCCESS,
      newValue: 'true',
    });
    const systems: SystemInfo[] = [
      {
        name: 'test',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
      {
        name: 'test2',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
    ];

    jest.spyOn(component.facade, 'updateSystemList');
    jest.spyOn(component.facade, 'selectSystems').mockReturnValue(of(systems));

    component.storageEventListener(event);

    expect(component.state.selectedSystem).toBe('test2');
  });

  it('should select next system if first system deleted and key is SYSTEM_DELETED_SUCCESS', () => {
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.SYSTEM_DELETED_SUCCESS,
      newValue: 'true',
    });
    const system1: SystemInfo = {
      name: 'test1',
      unitType: '',
      id: '',
      inVisibility: '',
      systemShape: '',
      isHangerEnabled: false,
      isClearance: false,
    };
    const system2: SystemInfo = {
      name: 'test2',
      unitType: '',
      id: '',
      inVisibility: '',
      systemShape: '',
      isHangerEnabled: false,
      isClearance: false,
    };
    component.systemInfo$ = of([system1, system2]);

    jest.spyOn(facade, 'updateSystemList');
    jest.spyOn(facade, 'selectSystems').mockReturnValue(of([system2]));

    component.storageEventListener(event);

    expect(component.state.selectedSystem).toBe('test2');
  });

  it('should select the previous system when a system other than the first one is deleted and the key is SYSTEM_DELETED_SUCCESS', () => {
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.SYSTEM_DELETED_SUCCESS,
      newValue: 'true',
    });
    const system1: SystemInfo = {
      name: 'test1',
      unitType: '',
      id: '',
      inVisibility: '',
      systemShape: '',
      isHangerEnabled: false,
      isClearance: false,
    };
    const system2: SystemInfo = {
      name: 'test2',
      unitType: '',
      id: '',
      inVisibility: '',
      systemShape: '',
      isHangerEnabled: false,
      isClearance: false,
    };
    const system3: SystemInfo = {
      name: 'test3',
      unitType: '',
      id: '',
      inVisibility: '',
      systemShape: '',
      isHangerEnabled: false,
      isClearance: false,
    };
    component.systemInfo$ = of([system1, system2, system3]);

    jest.spyOn(facade, 'updateSystemList');
    jest.spyOn(facade, 'selectSystems').mockReturnValue(of([system1, system2]));

    component.storageEventListener(event);

    expect(component.state.selectedSystem).toBe('test2');
  });

  it('should select the renamed system if key is SYSTEM_RENAMED_SUCCESS', () => {
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.SYSTEM_RENAMED_SUCCESS,
      newValue: 'true',
    });
    let systems: SystemInfo[] = [
      {
        name: 'test',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
      {
        name: 'test2',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
    ];
    component.systemInfo$ = of([systems[0]]);

    jest.spyOn(facade, 'updateSystemList');
    jest.spyOn(facade, 'selectSystems').mockReturnValue(of([systems[1]]));

    component.storageEventListener(event);

    expect(component.state.selectedSystem).toBe('test2');
  });

  it('should update systems list if key is SYSTEM_DUPLICATED_SUCCESS', () => {
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.SYSTEM_DUPLICATED_SUCCESS,
      newValue: 'true',
    });
    const systems: SystemInfo[] = [
      {
        name: 'test',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
      {
        name: 'test2',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
    ];
    component.state.systemList = [];
    jest.spyOn(facade, 'updateSystemList');
    jest.spyOn(facade, 'selectSystems').mockReturnValue(of(systems));

    component.storageEventListener(event);

    expect(component.state.systemList.length).toBe(2);
  });

  it('should update systems list if key is IMPORT_SYSTEMS_SUCCESS', () => {
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.IMPORT_SYSTEMS_SUCCESS,
      newValue: 'true',
    });
    const systems: SystemInfo[] = [
      {
        name: 'test',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
      {
        name: 'test2',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
    ];
    component.state.systemList = [];
    jest.spyOn(facade, 'updateSystemList');
    jest.spyOn(facade, 'selectSystems').mockReturnValue(of(systems));

    component.storageEventListener(event);

    expect(component.state.systemList.length).toBe(2);
  });

  it('should update systems list if key is REORDERED_SYSTEMS_SUCCESS', () => {
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.REORDERED_SYSTEMS_SUCCESS,
      newValue: 'true',
    });
    const systems: SystemInfo[] = [
      {
        name: 'test',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
      {
        name: 'test2',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
    ];
    component.state.systemList = [];
    jest.spyOn(facade, 'updateSystemList');
    jest.spyOn(facade, 'selectSystems').mockReturnValue(of(systems));

    component.storageEventListener(event);

    expect(component.state.systemList.length).toBe(2);
  });

  it('should update fitting list', () => {
    const e: Item = {
      fittingType: 'testFittingType',
      angle: '45',
      connectors: 'connector1',
      displayPosition: 'Top',
      manufacturer: 'testManufacturer',
      sizeRange: '1-2',
      shape: 'Round',
      lengthTooltip: '5',
      serviceType: 'Type2',
      serviceTypeColor: 'Red',
      leadLength: '3',
      bendRadius: '1',
      descriptionInstance: 'testDescription',
      descriptionType: '',
      id: 'testId',
      isDefault: false,
      image: 'testImage',
      isDisabled: false,
      tooltipItems: [],
      name: 'testName',
      category: 'testCategory',
      unit: 'testUnit',
      spacing: 'testSpacing',
      distFromFittings: 'testDistFromFittings',
      distFromCouplings: 'testDistFromCouplings',
      distFromBeam: 'testDistFromBeam',
      diameter: 'testDiameter',
      depth: 'testDepth',
      width: 'testWidth',
      errorRodLength: 'testErrorRodLength',
      errorHangerColor: 'testErrorHangerColor',
      rodDiameter: 'testRodDiameter',
      noOverride: false,
      itemType: 'testItemType',
      isEditViewSettings: false,
      isHanger: 'testIsHanger',
      isSysQueConnectOn: false,
      offsetType: 'testoffsetType',
      bendType: 'testBendType',
      defaultFor: 'testDefaultFor',
      position: 'testPosition',
      specId: 'testSpecId',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: '',
      height: '',
      fullPath: ''
    };
    component.selectedItems = [];
    const updateLocalStorageSpy = jest.spyOn(component.copyPasteService, 'setCopiedItemsList');
    component.copyPasteService.copiedItemsList$ = of([]);

    component.updateCopiedItemList(e);

    expect(component.selectedItems).toEqual([e]);
    expect(updateLocalStorageSpy).toHaveBeenCalled();
  });

  it('should handle "Create Category" category context menu item', () => {
    const sysquePopupConfig = new SysquePopupConfig();
    createDialog(sysquePopupConfig, GlobalConstants.CREATE_CATEGORY_NAME_DIALOG);

    component.handleCategoryContextMenuItem(GlobalConstants.CreateCategory);

    expect(facade.sendPopupRoutingAction).toHaveBeenCalledWith(
      GlobalConstants.CREATE_CATEGORY_NAME_DIALOG,
      sysquePopupConfig.width,
      sysquePopupConfig.height
    );
  });

  it('should handle "Delete Category" category context menu item', () => {
    const sysquePopupConfig = new SysquePopupConfig();
    createDialog(sysquePopupConfig, GlobalConstants.DELETE_CATEGORY_NAME_DIALOG);

    component.handleCategoryContextMenuItem(GlobalConstants.DeleteCategory);

    expect(facade.sendPopupRoutingAction).toHaveBeenCalledWith(
      GlobalConstants.DELETE_CATEGORY_NAME_DIALOG,
      sysquePopupConfig.width,
      sysquePopupConfig.height
    );
  });

  it('should handle "Rename Category" category context menu item', () => {
    const sysquePopupConfig = new SysquePopupConfig();
    createDialog(sysquePopupConfig, GlobalConstants.RENAME_CATEGORY_NAME_DIALOG);

    component.handleCategoryContextMenuItem(GlobalConstants.RenameCategory);

    expect(facade.sendPopupRoutingAction).toHaveBeenCalledWith(
      GlobalConstants.RENAME_CATEGORY_NAME_DIALOG,
      sysquePopupConfig.width,
      sysquePopupConfig.height
    );
  });

  it('should handle "Copy Category to System" category context menu item', () => {
    //TODO: implement test
    component.handleCategoryContextMenuItem(GlobalConstants.CopyCategoryToSystem);
  });

  it('should should not handle unknown category context menu item', () => {
    component.handleCategoryContextMenuItem('item');

    expect(facade.sendPopupRoutingAction).toHaveBeenCalledTimes(0);
  });

  it('should close other context menu', () => {
    const mockSystemMenu: SysQueContextMenuComponent = new SysQueContextMenuComponent();
    const mockCategoryMenu: SysQueContextMenuComponent = new SysQueContextMenuComponent();
    jest.spyOn(mockSystemMenu, 'hideContextMenu');
    jest.spyOn(mockCategoryMenu, 'hideContextMenu');
    component.systemContextMenu = mockSystemMenu;
    component.categoryContextMenu = mockCategoryMenu;

    component.closeOtherContextMenu(mockCategoryMenu);

    expect(component.systemContextMenu.hideContextMenu).toHaveBeenCalled();
    expect(component.categoryContextMenu.hideContextMenu).not.toHaveBeenCalled();
  });

  it('should handle CATEGORY_CREATION_SUCCESS', () => {
    const mockEvent = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.CATEGORY_CREATION_SUCCESS,
      newValue: 'true',
    });
    const mockCategories: TabDescription[] = [
      { tabName: 'test1', tabType: 'test1', isCustomContent: 'true' },
      { tabName: 'test2', tabType: 'test2', isCustomContent: 'true' },
    ];
    component.state.selectedCategory = 'test1';
    component.state.selectedSystem = 'system1';
    component.state.categoryList = [mockCategories[0]];
    component.categoryList$ = of([mockCategories[0]]);
    jest.spyOn(facade, 'notifyGetCategoryListAction').mockReturnValue(of(mockCategories));
    component.fittingList$ = of([item1]);
    jest.spyOn(facade, 'notifyGetFittingsListAction').mockReturnValue(of([item1]));
    component.storageEventListener(mockEvent);
    expect(component.state.categoryList.length).toBe(2);
  });

  it('should handle CATEGORY_RENAMED_SUCCESS', () => {
    const mockEvent = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.CATEGORY_RENAMED_SUCCESS,
      newValue: 'true',
    });
    const mockCategories1: TabDescription[] = [{ tabName: 'test1', tabType: 'test1', isCustomContent: 'true' }];
    const mockCategories2: TabDescription[] = [{ tabName: 'test2', tabType: 'test2', isCustomContent: 'true' }];
    component.state.categoryList = mockCategories1;
    component.state.selectedCategory = 'test1';
    component.state.selectedSystem = 'system1';
    component.categoryList$ = of(mockCategories1);
    jest.spyOn(component.facade, 'notifyGetCategoryListAction').mockReturnValue(of(mockCategories2));
    component.fittingList$ = of([item1]);
    jest.spyOn(facade, 'notifyGetFittingsListAction').mockReturnValue(of([item1]));
    component.storageEventListener(mockEvent);
    expect(component.state.selectedCategory).toBe('test2');
  });

  it('should handle CATEGORY_DELETED_SUCCESS', () => {
    const mockEvent = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.CATEGORY_DELETED_SUCCESS,
      newValue: 'true',
    });
    const mockCategories: TabDescription[] = [
      { tabName: 'test1', tabType: 'test1', isCustomContent: 'true' },
      { tabName: 'test2', tabType: 'test2', isCustomContent: 'true' },
    ];
    const systemList: SystemInfo[] = [
      {
        name: 'test',
        unitType: 'test',
        id: 'test',
        inVisibility: 'test',
        systemShape: 'test',
        isHangerEnabled: true,
        isClearance: true,
      },
    ];
    component.systemInfo$ = of(systemList);
    component.state.categoryList = mockCategories;
    component.state.selectedCategory = 'test2';
    component.state.selectedSystem = 'system1';
    component.categoryList$ = of(mockCategories);
    jest.spyOn(component.facade, 'notifyGetCategoryListAction').mockReturnValue(of([mockCategories[0]]));
    component.fittingList$ = of([item1]);
    jest.spyOn(facade, 'notifyGetFittingsListAction').mockReturnValue(of([item1]));

    component.storageEventListener(mockEvent);

    expect(component.state.selectedCategory).toBe('test1');
  });

  it('should handle LINE_GRAPHICS_SUCCESS event', () => {
    const testEvent = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.LINE_GRAPHICS_SUCCESS,
      newValue: 'true',
    });
    component.state.selectedCategory = 'Category1';

    jest.spyOn(component, 'onCategoryChanged');

    component.storageEventListener(testEvent);

    expect(component.onCategoryChanged).toHaveBeenCalledWith({ value: "Category1" });
  });
});
