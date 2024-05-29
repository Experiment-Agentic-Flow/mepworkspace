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
    facade.getFittings = jest.fn().mockReturnValue(mockFittings);

    component.setDefaultCategoryAndFittingList();

    setTimeout(() => {
      expect(component.defaultCategory).toEqual(mockCategories[0].tabName);
      expect(component.state.selectedCategory).toEqual(mockCategories[0].tabName);
      expect(facade.getFittings).toHaveBeenCalledWith(component.state.selectedSystem, component.state.selectedCategory);
      expect(component.state.fittingList).toEqual(mockFittings);
      done();
    });
  });

  it('should handle category change', () => {
    const testValue = 'testValue';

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
    jest.spyOn(component.facade, 'getFittings').mockReturnValue([]);
    component.state.categoryList = testCategoryList;

    component.ngOnInit();

    component.categoryList$.subscribe((value) => {
      expect(value).toEqual(testCategoryList);
    });
  });

  it('should initialize fittingsList on ngOnInit', () => {
    const testFittingList = [];
    jest.spyOn(component.facade, 'getFittings').mockReturnValue(testFittingList);
    component.state.fittingList = testFittingList;

    component.ngOnInit();

    expect(component.fittingsList).toEqual(testFittingList);
  });

  it('should initialize fittingsList$ on ngOnInit', () => {
    const testFittingList = [];
    jest.spyOn(component.facade, 'getFittings').mockReturnValue(testFittingList);
    component.state.fittingList = testFittingList;

    component.ngOnInit();

    component.fittingsList$.subscribe((value) => {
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

  it('should call updateSystemList and selectSystems when storage event key is in systemActions', () => {
    const systemActions = [
      GlobalConstants.SYSTEM_CREATION_SUCCESS,
      GlobalConstants.SYSTEM_DELETED_SUCCESS,
      GlobalConstants.SYSTEM_RENAMED_SUCCESS,
      GlobalConstants.SYSTEM_DUPLICATED_SUCCESS,
    ];

    systemActions.forEach((action) => {
      const mockEvent = new StorageEvent('storage', { key: action });
      facade.updateSystemList = jest.fn();
      facade.selectSystems = jest.fn();

      component.storageEventListener(mockEvent);

      expect(facade.updateSystemList).toHaveBeenCalled();
      expect(facade.selectSystems).toHaveBeenCalled();
    });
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
      serviceColor: 'Red',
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
      offSetType: 'testOffsetType',
      bendType: 'testBendType',
      defaultFor: 'testDefaultFor',
      position: 'testPosition',
      specId: 'testSpecId',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: '',
      height: '',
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

  it('should update addFittingState.categoryList when storage event key is CATEGORY_RENAMED_SUCCESS', () => {
    const mockEvent = new StorageEvent('storage', {
      key: GlobalConstants.CATEGORY_CREATION_SUCCESS,
      newValue: JSON.stringify({ test: 'test' }),
    });
    component.categoryMenuItems = [
      { label: GlobalConstants.CreateCategory, disabled: false },
      { label: GlobalConstants.RenameCategory, disabled: false },
      { label: GlobalConstants.DeleteCategory, disabled: false },
    ];
    const mockCategories = [
      { tabName: 'test1', tabType: 'test1', isCustomContent: 'true' },
      { tabName: 'test2', tabType: 'test2', isCustomContent: 'true' },
    ];
    component.categoryList$ = of(mockCategories);
    jest.spyOn(component, 'storageEventListenerForCategories');

    component.storageEventListener(mockEvent);

    expect(component.storageEventListenerForCategories).toHaveBeenCalled();
  });

  it('should handle CATEGORY_DELETED_SUCCESS', () => {
    const mockState: SysqueElectricalState = {
      systemList: [],
      categoryList: [],
      fittingList: [],
      selectedCategory: '',
      selectedSystem: 'system test',
      checkBoxConfigs: [],
      isHangerNeeded: false,
      isCableTrayClearanceNeeded: false,
      showCategoryList: false,
      showAddFittingBtn: false,
      isCableTrayClearance: false,
      onlyFittingProcess: false,
      processingEnabled: undefined,
      showNonStandard: undefined,
      cableTrayNumberText: [],
      projectName: '',
      projectAndPanelName: [],
      wirefillSpec: '',
    };
    jest.spyOn(component.facade, 'getManageModeSourceState').mockReturnValue(mockState);
    const mockCategories1: TabDescription[] = [
      { tabName: 'test1', tabType: 'test1', isCustomContent: 'true' },
      { tabName: 'test2', tabType: 'test2', isCustomContent: 'true' },
    ];
    const mockCategories2: TabDescription[] = [
      { tabName: 'test1', tabType: 'test1', isCustomContent: 'true' },
      { tabName: 'test3', tabType: 'test2', isCustomContent: 'true' },
    ];
    component.state.categoryList = mockCategories1;
    component.state.selectedCategory = 'test2';
    component.state.selectedSystem = 'system test';
    component.categoryList$ = of(mockCategories1);
    component.onCategoryChanged = jest.fn();
    jest.spyOn(component.facade, 'notifyGetCategoryListAction').mockReturnValue(of(mockCategories2));

    component.storageEventListenerForCategories(GlobalConstants.CATEGORY_DELETED_SUCCESS);

    expect(component.state.selectedCategory).toBe('test1');
    expect(component.onCategoryChanged).toHaveBeenCalledWith({
      value: 'test1',
      event: 'event from storage event listener',
    });
  });

  it('should handle CATEGORY_CREATION_SUCCESS', () => {
    const mockCategories: TabDescription[] = [
      { tabName: 'test1', tabType: 'test1', isCustomContent: 'true' },
      { tabName: 'test2', tabType: 'test2', isCustomContent: 'true' },
    ];
    component.state.selectedCategory = 'test1';
    component.state.categoryList = mockCategories;
    component.categoryList$ = of(component.state.categoryList);
    component.onCategoryChanged = jest.fn();

    component.storageEventListenerForCategories(GlobalConstants.CATEGORY_CREATION_SUCCESS);

    expect(component.state.selectedCategory).toBe('test1');
    expect(component.onCategoryChanged).toHaveBeenCalledWith({
      value: 'test1',
      event: 'event from storage event listener',
    });
  });

  it('should handle CATEGORY_RENAMED_SUCCESS', () => {
    const mockCategories1: TabDescription[] = [
      { tabName: 'test1', tabType: 'test1', isCustomContent: 'true' },
      { tabName: 'test2', tabType: 'test2', isCustomContent: 'true' },
    ];
    const mockCategories2: TabDescription[] = [
      { tabName: 'test1', tabType: 'test1', isCustomContent: 'true' },
      { tabName: 'test3', tabType: 'test2', isCustomContent: 'true' },
    ];
    component.state.categoryList = mockCategories1;
    component.state.selectedCategory = 'category1';
    component.state.selectedSystem = 'system1';
    component.categoryList$ = of(mockCategories1);
    component.onCategoryChanged = jest.fn();
    jest.spyOn(component.facade, 'notifyGetCategoryListAction').mockReturnValue(of(mockCategories2));

    component.storageEventListenerForCategories(GlobalConstants.CATEGORY_RENAMED_SUCCESS);

    expect(component.state.selectedCategory).toBe('test3');
    expect(component.onCategoryChanged).toHaveBeenCalledWith({
      value: 'test3',
      event: 'event from storage event listener',
    });
  });
});
