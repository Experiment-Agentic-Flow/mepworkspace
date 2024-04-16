/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { AddFittingPanelFrameComponent } from './add-fitting-panel-frame.component';
import { ADD_FITTING_PANEL_FRAME_FACADE_TOKEN } from '../../../../../data-access/src/lib/domain/facades-models/add-fitting-panel-frame-facade-interface';
import { CUSTOM_ELEMENTS_SCHEMA, ChangeDetectorRef } from '@angular/core';
import { GlobalConstants } from '../../constants/global-constants';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { SystemState } from '../../models/system-state';
import { SelectSystemComponent } from '../select-system/select-system.component';
import { SELECT_SYSTEM_FACADE_TOKEN } from '../../../../../data-access/src/lib/domain/facades-models/select-system-facade-interface';
import { CategoryScopeComponent } from '../category-scope/category-scope.component';
import { CATEGORY_SCOPE_FACADE_TOKEN } from '../../../../../data-access/src/lib/domain/facades-models/category-scope-facade-interface';
import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { createDialog } from '../../popup-dialog-factory/popup-dialog.facade';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { SysQueContextMenuComponent } from '../../../../../../shared/ui/src/lib/components/sysque-context-menu/sysque-context-menu.component';
import { TabDescription } from '../../../../../data-access/src/lib/domain/tab-description';
import { ImageDescriptionType } from '../../../../../../shared/ui/src/lib/enums/image-description-type';
import { PastedItemsInfo } from '../../models/pasted-items-info';

describe('AddFittingPanelFrameComponent', () => {
  let component: AddFittingPanelFrameComponent;
  let fixture: ComponentFixture<AddFittingPanelFrameComponent>;
  let mockFacade = {
    getAddFittingState: jest.fn().mockReturnValue(new SysqueElectricalState()),
    updateLocalStorage: jest.fn(),
    notifyGetCategoryListAction: jest.fn().mockReturnValue(of([])),
    notifyGetFittingsListAction: jest.fn().mockReturnValue(of([])),
    sendPopupRoutingAction: jest.fn(),
    saveChanges: jest.fn(),
    resetManageState: jest.fn(),
    resetFittingModeState: jest.fn(),
    updateSystemList: jest.fn(),
    selectSystems: jest.fn(),
    getFittings: jest.fn().mockReturnValue(of([])),
    getReplaceFittingUpdate: jest.fn().mockReturnValue([]),
    executePasteItemsAction: jest.fn(),
    getLocalStorageUpdateForCopiedItems: jest.fn().mockReturnValue([]),
    checkForDuplicateItems: jest.fn().mockReturnValue([]),
    getReplaceItemsUpdate: jest.fn().mockReturnValue([]),
  };
  let mockSelectSystemFacade = {
    selectManageMode: jest.fn().mockReturnValue(of(false)),
    getSystemState: jest.fn().mockReturnValue({ selectedSystem: 'test' }),
  };
  let mockCategoryScopeFacade = {};
  let cdr = {
    detectChanges: jest.fn(),
  };

  const item1: Item = {
    descriptionInstance: 'Test Description',
    descriptionType: 'Test Description Type',
    angle: '45',
    connectors: '2',
    displayPosition: 'Test Position',
    manufacturer: 'Test Manufacturer',
    sizeRange: 'Test Size Range',
    serviceColor: 'Test Service Color',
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
    offSetType: '',
    bendType: '',
    specId: '',
    defaultFor: '',
    position: '',
    imageDescriptionType: ImageDescriptionType.INN,
    itemPath: '',
  };

  const item2: Item = {
    descriptionInstance: 'Test Description',
    angle: '45',
    connectors: '2',
    displayPosition: 'Test Position',
    manufacturer: 'Test Manufacturer',
    sizeRange: 'Test Size Range',
    serviceColor: 'Test Service Color',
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
    tooltipVisible: false,
    itemType: '',
    isEditViewSettings: false,
    isHanger: '',
    isSysQueConnectOn: false,
    offSetType: '',
    bendType: '',
    specId: '',
    defaultFor: '',
    position: '',
    descriptionType: '',
    imageDescriptionType: ImageDescriptionType.INN,
    itemPath: '',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AddFittingPanelFrameComponent, SelectSystemComponent, CategoryScopeComponent],
      providers: [
        { provide: ADD_FITTING_PANEL_FRAME_FACADE_TOKEN, useValue: mockFacade },
        { provide: SELECT_SYSTEM_FACADE_TOKEN, useValue: mockSelectSystemFacade },
        { provide: CATEGORY_SCOPE_FACADE_TOKEN, useValue: mockCategoryScopeFacade },
        { provide: CategoryScopeComponent, useValue: {} },
        { provide: ChangeDetectorRef, useValue: cdr },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AddFittingPanelFrameComponent);
    component = fixture.componentInstance;
    component.defaultCategory = 'test';
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should update local storage on value change', () => {
    component.menuItems = [
      { label: 'test', disabled: false },
      { label: 'test', disabled: false },
      { label: 'test', disabled: false },
    ];
    component.categoryMenuItems = [
      { label: GlobalConstants.CreateCategory, disabled: false },
      { label: GlobalConstants.RenameCategory, disabled: false },
      { label: GlobalConstants.RemoveCategory, disabled: false },
    ];
    component.onValueChanged({ value: 'test', event: { key: 'test' } });
    expect(mockFacade.updateLocalStorage).toHaveBeenCalledWith(
      GlobalConstants.ADD_FITTING_SYSTEM_STATE,
      component.addFittingState
    );
  });

  it('should update local storage on beforeunload', () => {
    component.beforeunloadHandler(new Event('beforeunload'));
    expect(mockFacade.updateLocalStorage).toHaveBeenCalledWith(GlobalConstants.SYSTEM_STATE, new SystemState());
  });

  it('should call saveChanges on manageModeClicked', () => {
    component.manageModeClicked();
    expect(mockFacade.saveChanges).toHaveBeenCalledWith(GlobalConstants.Fitting2Manage);
  });

  it('should call saveChanges and reset state on doneClicked', () => {
    component.doneClicked();
    expect(mockFacade.saveChanges).toHaveBeenCalledWith(GlobalConstants.Fitting2Docked);
    expect(mockFacade.resetManageState).toHaveBeenCalled();
    expect(mockFacade.resetFittingModeState).toHaveBeenCalled();
  });

  it('should not update state if value is empty', () => {
    component.onCategoryChanged({ value: undefined, event: undefined });
    expect(component.addFittingState.selectedCategory).toBe('');
    expect(component.addFittingState.fittingList).toEqual([]);
  });

  it('should update state and get fittings list if value is defined', () => {
    component.categoryMenuItems = [
      { label: GlobalConstants.CreateCategory, disabled: false },
      { label: GlobalConstants.RenameCategory, disabled: false },
      { label: GlobalConstants.RemoveCategory, disabled: false },
    ];
    const testValue = 'test';
    const testFittingsList = [];
    mockFacade.notifyGetFittingsListAction.mockReturnValue(testFittingsList);
    component.onCategoryChanged({ value: testValue, event: { key: 'test' } });
    expect(mockFacade.notifyGetFittingsListAction).toHaveBeenCalledWith(
      component.addFittingState.selectedSystem,
      testValue
    );
    expect(component.addFittingState.selectedCategory).toEqual(testValue);
    expect(component.addFittingState.fittingList).toEqual(testFittingsList);
  });

  it('should update tooltipItems for each item in fittings list', () => {
    const testValue = 'test';
    const testFittingsList = [{ tooltipItems: ['item1', 'item2'] }, { tooltipItems: ['item1', 'item2'] }];
    const testTooltipItems = ['item1', 'item2'];
    mockFacade.notifyGetFittingsListAction.mockReturnValue(testFittingsList);
    component.onCategoryChanged({ value: testValue });
    testFittingsList.forEach((item) => {
      expect(item.tooltipItems).toEqual(testTooltipItems);
    });
  });

  it('should handle "Create Category" category context menu item', () => {
    const sysquePopupConfig = new SysquePopupConfig();
    createDialog(sysquePopupConfig, GlobalConstants.CREATE_CATEGORY_NAME_DIALOG);

    component.handleCategoryContextMenuItem(GlobalConstants.CreateCategory);

    expect(mockFacade.sendPopupRoutingAction).toHaveBeenCalledWith(
      GlobalConstants.CREATE_CATEGORY_NAME_DIALOG,
      sysquePopupConfig.width,
      sysquePopupConfig.height
    );
  });

  it('should handle "Remove Category" category context menu item', () => {
    const sysquePopupConfig = new SysquePopupConfig();
    createDialog(sysquePopupConfig, GlobalConstants.REMOVE_CATEGORY_NAME_DIALOG);

    component.handleCategoryContextMenuItem(GlobalConstants.RemoveCategory);

    expect(mockFacade.sendPopupRoutingAction).toHaveBeenCalledWith(
      GlobalConstants.REMOVE_CATEGORY_NAME_DIALOG,
      sysquePopupConfig.width,
      sysquePopupConfig.height
    );
  });

  it('should handle "Rename Category" category context menu item', () => {
    const sysquePopupConfig = new SysquePopupConfig();
    createDialog(sysquePopupConfig, GlobalConstants.RENAME_CATEGORY_NAME_DIALOG);

    component.handleCategoryContextMenuItem(GlobalConstants.RenameCategory);

    expect(mockFacade.sendPopupRoutingAction).toHaveBeenCalledWith(
      GlobalConstants.RENAME_CATEGORY_NAME_DIALOG,
      sysquePopupConfig.width,
      sysquePopupConfig.height
    );
  });

  it('should handle "Create System" context menu item', () => {
    const sysquePopupConfig = new SysquePopupConfig();
    createDialog(sysquePopupConfig, GlobalConstants.CREATE_SYSTEM_NAME_DIALOG);
    component.handleContextMenuItem(GlobalConstants.CreateSystem);
    expect(mockFacade.sendPopupRoutingAction).toHaveBeenCalledWith(
      GlobalConstants.CREATE_SYSTEM_NAME_DIALOG,
      sysquePopupConfig.width,
      sysquePopupConfig.height
    );
  });

  it('should handle "Rename System" context menu item', () => {
    const sysquePopupConfig = new SysquePopupConfig();
    createDialog(sysquePopupConfig, GlobalConstants.RENAME_SYSTEM_NAME_DIALOG);
    component.handleContextMenuItem(GlobalConstants.RenameSystem);
    expect(mockFacade.sendPopupRoutingAction).toHaveBeenCalledWith(
      GlobalConstants.RENAME_SYSTEM_NAME_DIALOG,
      sysquePopupConfig.width,
      sysquePopupConfig.height
    );
  });

  it('should handle "Remove System" context menu item', () => {
    const sysquePopupConfig = new SysquePopupConfig();
    createDialog(sysquePopupConfig, GlobalConstants.REMOVE_SYSTEM_NAME_DIALOG);
    component.handleContextMenuItem(GlobalConstants.RemoveSystem);
    expect(mockFacade.sendPopupRoutingAction).toHaveBeenCalledWith(
      GlobalConstants.REMOVE_SYSTEM_NAME_DIALOG,
      sysquePopupConfig.width,
      sysquePopupConfig.height
    );
  });

  it('should not update addFittingState if event key does not match', () => {
    const testEvent = new StorageEvent('storage', {
      key: 'testKey',
      newValue: JSON.stringify({ key: 'testKey', value: 'testValue' }),
    });
    component.storageEventListener(testEvent);
    expect(component.addFittingState).not.toEqual({ key: 'testKey', value: 'testValue' });
  });

  it('should handle paste event', () => {
    component.categoryMenuItems = [
      { label: GlobalConstants.CreateCategory, disabled: false },
      { label: GlobalConstants.RenameCategory, disabled: false },
      { label: GlobalConstants.RemoveCategory, disabled: false },
    ];
    const mockCopiedItems: PastedItemsInfo[] = [
      {
        isCancel: false,
        isReplace: false,
        isReplaceAll: false,
        copiedItem: item1,
        srcSystemName: 'System1',
        destSystemName: 'System2',
        category: 'Ladder Cable Tray',
        isDuplicate: false,
        destCategory: 'destCategory',
        isDestCustomContent: 'false',
      },
      {
        isCancel: false,
        isReplace: false,
        isReplaceAll: false,
        copiedItem: item2,
        srcSystemName: 'System1',
        destSystemName: 'System2',
        category: 'Ladder Cable Tray',
        isDuplicate: false,
        destCategory: 'destCategory',
        isDestCustomContent: 'false',
      },
    ];
    const testEvent = new StorageEvent('storage', {
      key: GlobalConstants.CanExecutePasteLogic,
      newValue: 'true',
    });
    jest.spyOn(component, 'resetItemStyle');
    const viewChild = { resetStyle: jest.fn() } as any;
    component.categoryScope = viewChild;
    jest.spyOn(mockFacade, 'getReplaceItemsUpdate').mockReturnValue(mockCopiedItems);
    jest.spyOn(component, 'onPasteEventLogic');

    component.storageEventListener(testEvent);

    expect(component.copiedItemList).toEqual(mockCopiedItems);
    expect(component.onPasteEventLogic).toHaveBeenCalledWith(mockCopiedItems);
  });

  it('should update addFittingState if event key matches', () => {
    const state = new SysqueElectricalState();
    const testEvent = new StorageEvent('storage', {
      key: GlobalConstants.ADD_FITTING_SYSTEM_STATE,
      newValue: JSON.stringify(state),
    });
    component.storageEventListener(testEvent);
    expect(component.addFittingState).toEqual(state);
  });

  it('should update addFittingState when storage event key is ADD_FITTING_SYSTEM_STATE', () => {
    const mockEvent = new StorageEvent('storage', {
      key: GlobalConstants.ADD_FITTING_SYSTEM_STATE,
      newValue: JSON.stringify({ test: 'test' }),
    });

    component.storageEventListener(mockEvent);

    expect(component.addFittingState).toEqual({ test: 'test' });
  });

  it('should update addFittingState.categoryList when storage event key is CATEGORY_CREATION_SUCCESS', () => {
    const mockCategories: TabDescription[] = [
      { tabName: 'test1', tabType: 'test1', isCustomContent: 'true' },
      { tabName: 'test2', tabType: 'test2', isCustomContent: 'true' },
    ];
    const mockEvent = new StorageEvent('storage', {
      key: GlobalConstants.CATEGORY_CREATION_SUCCESS,
      newValue: JSON.stringify({ test: 'test' }),
    });
    component.addFittingState.selectedCategory = 'test2';
    component.categoryMenuItems = [
      { label: GlobalConstants.CreateCategory, disabled: false },
      { label: GlobalConstants.RenameCategory, disabled: false },
      { label: GlobalConstants.RemoveCategory, disabled: false },
    ];
    jest.spyOn(component, 'storageEventListenerForCategories');
    jest.spyOn(mockFacade, 'notifyGetCategoryListAction').mockReturnValue(of(mockCategories));
    component.categoryList$ = of(mockCategories);

    component.storageEventListener(mockEvent);

    expect(component.addFittingState.selectedCategory).toEqual('test2');
  });

  it('should call updateSystemList and selectSystems when storage event key is in systemActions', () => {
    const systemActions = [
      GlobalConstants.SYSTEM_CREATION_SUCCESS,
      GlobalConstants.SYSTEM_DELETED_SUCCESS,
      GlobalConstants.SYSTEM_RENAMED_SUCCESS,
    ];

    systemActions.forEach((action) => {
      const mockEvent = new StorageEvent('storage', { key: action });
      mockFacade.updateSystemList = jest.fn();
      mockFacade.selectSystems = jest.fn().mockReturnValue(of([]));

      component.storageEventListener(mockEvent);

      expect(mockFacade.updateSystemList).toHaveBeenCalled();
      expect(mockFacade.selectSystems).toHaveBeenCalled();
    });
  });

  it('should set default category and fitting list', (done) => {
    const mockCategories = [{ tabName: 'test', tabType: 'test', isCustomContent: 'true' }];
    const mockFittings = [];
    component.categoryList$ = of(mockCategories);
    component.facade.getFittings = jest.fn().mockReturnValue(mockFittings);
    const spy = jest.spyOn(component.facade, 'updateLocalStorage');

    component.setDefaultCategoryAndFittingList();

    setTimeout(() => {
      expect(component.defaultCategory).toEqual(mockCategories[0].tabName);
      expect(component.addFittingState.selectedCategory).toEqual(mockCategories[0].tabName);
      expect(component.facade.getFittings).toHaveBeenCalledWith(
        component.addFittingState.selectedSystem,
        component.addFittingState.selectedCategory
      );
      expect(component.addFittingState.fittingList).toEqual(mockFittings);
      expect(spy).toHaveBeenCalledWith(GlobalConstants.CopiedItems, []);
      expect(spy).toHaveBeenCalledWith(GlobalConstants.SrcCopiedItems, []);
      expect(spy).toHaveBeenCalledWith(GlobalConstants.ReplaceItemsUpdate, []);
      done();
    });
  });

  it('should add storage event listener on ngOnInit', () => {
    const addEventListenerSpy = jest.spyOn(window, 'addEventListener');
    const spy = jest.spyOn(component.facade, 'updateLocalStorage');

    component.ngOnInit();

    expect(addEventListenerSpy).toHaveBeenCalledWith('storage', expect.any(Function));
    expect(component.selectedItems).toEqual([]);
    expect(spy).toHaveBeenCalledWith(GlobalConstants.SrcCopiedItems, []);
    addEventListenerSpy.mockRestore();
  });

  it('should call getAddFittingState on ngOnInit', () => {
    component.ngOnInit();

    expect(mockFacade.getAddFittingState).toHaveBeenCalled();
  });

  it('should set systemInfo$ to undefined on ngOnInit', () => {
    component.ngOnInit();

    expect(component.systemInfo$).toBeUndefined();
  });

  it('should set fittingsList$ to undefined on ngOnInit', () => {
    component.ngOnInit();

    expect(component.fittingsList$).toBeUndefined();
  });

  it('should set categoryList$ to undefined on ngOnInit', () => {
    component.ngOnInit();

    expect(component.categoryList$).toBeUndefined();
  });

  it('should set fittingsList to undefined on ngOnInit', () => {
    component.ngOnInit();

    expect(component.fittingsList).toBeUndefined();
  });

  it('should set system to undefined on ngOnInit', () => {
    component.ngOnInit();

    expect(component.system).toBeUndefined();
  });

  it('should set defaultCategory to undefined on ngOnInit', () => {
    component.ngOnInit();

    expect(component.defaultCategory).toBeUndefined();
  });
  it('show in enclosing folder', () => {
    const item = { id: '1' } as Item;

    jest.spyOn(component.onShowInEnclosingFolder, 'emit');
    component.showInEnclosingFolder(item);
    expect(component.onShowInEnclosingFolder.emit).toHaveBeenCalledWith(item);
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
    const mockCategories: TabDescription[] = [
      { tabName: 'test1', tabType: 'test1', isCustomContent: 'true' },
      { tabName: 'test2', tabType: 'test2', isCustomContent: 'true' },
    ];
    component.addFittingState.selectedCategory = 'test1';
    component.addFittingState.categoryList = mockCategories;
    component.categoryList$ = of(component.addFittingState.categoryList);
    component.onCategoryChanged = jest.fn();

    component.storageEventListenerForCategories(GlobalConstants.CATEGORY_CREATION_SUCCESS);

    expect(component.addFittingState.selectedCategory).toBe('test1');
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
    component.addFittingState.categoryList = mockCategories1;
    component.addFittingState.selectedCategory = 'category1';
    component.addFittingState.selectedSystem = 'system1';
    component.categoryList$ = of(mockCategories1);
    component.onCategoryChanged = jest.fn();
    jest.spyOn(component.facade, 'notifyGetCategoryListAction').mockReturnValue(of(mockCategories2));

    component.storageEventListenerForCategories(GlobalConstants.CATEGORY_RENAMED_SUCCESS);

    expect(component.addFittingState.selectedCategory).toBe('test3');
    expect(component.onCategoryChanged).toHaveBeenCalledWith({
      value: 'test3',
      event: 'event from storage event listener',
    });
  });

  it('should not show right click menu if conditions are not met', () => {
    component.selectedItems = [];
    component.srcSelectedSystem = 'selectedSystem1';
    component.addFittingState.selectedSystem = 'selectedSystem2';
    const event = new MouseEvent('contextmenu', { bubbles: true });
    Object.defineProperty(event, 'target', { value: { tagName: 'IMG1' }, enumerable: true });

    component.onRightClick(event);

    expect(component.showRightClickMenu).toBeFalsy();
  });

  it('should update fitting list', () => {
    component.selectedItems = [];
    jest.spyOn(component.facade, 'getLocalStorageUpdateForCopiedItems').mockReturnValue([]);
    const updateLocalStorageSpy = jest.spyOn(component.facade, 'updateLocalStorage');

    component.updateCopiedItemList(item1);

    expect(component.selectedItems).toEqual([item1]);
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.SrcCopiedItems, [item1]);
  });

  it('should handle context menu item click', () => {
    const event = { itemData: { text: 'Paste' } };
    jest.spyOn(component, 'validatePasteScenario').mockReturnValue(true);
    jest.spyOn(component, 'checkForDuplicateItems').mockImplementation();
    const emitSpy = jest.spyOn(component.pasteError, 'emit');

    component.onContextMenuItemClick(event);

    expect(component.warningMsg).toBe('');
    expect(component.validatePasteScenario).toHaveBeenCalled();
    expect(emitSpy).not.toHaveBeenCalled();
    expect(component.checkForDuplicateItems).toHaveBeenCalled();
  });

  it('should emit paste error when validatePasteScenario returns false', () => {
    const event = { itemData: { text: 'Paste' } };
    jest.spyOn(component, 'validatePasteScenario').mockReturnValue(false);
    jest.spyOn(component, 'checkForDuplicateItems').mockImplementation();
    jest.spyOn(component, 'onPasteEventLogic').mockImplementation();
    const emitSpy = jest.spyOn(component.pasteError, 'emit');

    component.onContextMenuItemClick(event);

    expect(component.warningMsg).toBe('');
    expect(component.validatePasteScenario).toHaveBeenCalled();
    expect(emitSpy).toHaveBeenCalledWith(component.warningMsg);
    expect(component.checkForDuplicateItems).not.toHaveBeenCalled();
    expect(component.onPasteEventLogic).not.toHaveBeenCalled();
  });

  it('should remove item from srcCopied and update local storage', () => {
    const item: Item = item1;
    const srcCopied: Item[] = [item1, item2];

    jest.spyOn(component, 'resetItemStyle').mockImplementation(() => null);
    mockFacade.getLocalStorageUpdateForCopiedItems = jest.fn().mockReturnValue(srcCopied);
    mockFacade.updateLocalStorage = jest.fn();

    component.removeItem(item);

    expect(component.resetItemStyle).toHaveBeenCalledWith(item, true);
    expect(mockFacade.getLocalStorageUpdateForCopiedItems).toHaveBeenCalled();
    expect(mockFacade.updateLocalStorage).toHaveBeenCalledWith(
      GlobalConstants.SrcCopiedItems,
      expect.not.arrayContaining([item])
    );
    expect(mockFacade.updateLocalStorage).toHaveBeenCalledWith(GlobalConstants.DuplicateItemsUpdate, true);
  });

  it('should handle paste event logic', () => {
    const event: PastedItemsInfo[] = [
      {
        isCancel: false,
        isReplace: false,
        isReplaceAll: false,
        copiedItem: item1,
        srcSystemName: 'System1',
        destSystemName: 'System2',
        category: 'Ladder Cable Tray',
        isDuplicate: false,
        destCategory: 'destCategory',
        isDestCustomContent: 'false',
      },
    ];
    const onPasteEventLogicSpy = jest.spyOn(component, 'onPasteEventLogic');component.addFittingState.selectedCategory = 'Category1';
    component.addFittingState.selectedSystem = 'System1';
    jest.spyOn(mockFacade, 'notifyGetFittingsListAction').mockReturnValue([item1]);
    const spy = jest.spyOn(component, 'onCategoryChanged');
    jest.spyOn(component, 'updateStatus').mockImplementation();
    jest.spyOn(component, 'resetItemStyle').mockImplementation(() => null);

    component.onPasteEventLogic(event);

    expect(onPasteEventLogicSpy).toHaveBeenCalledWith(event);
  });

  it('should return true if selectedSystem is the same in dest and source', () => {
    component.srcSelectedSystem = 'Ladder Cable Tray';
    component.destSelectedSystem = 'Ladder Cable Tray';

    const result = component.validatePasteScenario();

    expect(result).toBe(false);
  });

  it('should return false if selectedcategory is custom content', () => {
    component.destSelectedSystem = 'System1';
    component.srcSelectedSystem = 'System2';
    component.srcSelectedCategory = GlobalConstants.IsCustomContent;

    const result = component.validatePasteScenario();

    expect(result).toBe(false);
    expect(component.warningMsg).toBe(GlobalConstants.CustomContentFitting);
  });

  it('should return false and set warningMsg if selectedCategory is different in destState and sourceState', () => {
    component.addFittingState.systemList = [
      {
        name: 'System1',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
      {
        name: 'System2',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: true,
      },
    ];
    component.destSelectedSystem = 'System2';
    component.srcSelectedSystem = 'System1';
    component.destSelectedCategory = 'Ladder Cable Tray';
    component.srcSelectedCategory = 'Ladder Cable Tray';
    component.copiedItemInfo = new PastedItemsInfo();
    component.copiedItemInfo.category = 'Ladder Cable Tray';
    jest.spyOn(component, 'getSelectedItemsDetails').mockReturnValue();

    const result = component.validatePasteScenario();

    expect(result).toBe(false);
    expect(component.warningMsg).toBe('Clearance and non-Clearance type fittings/trays cannot be in the same system.');
  });

  it('should return true if selectedCategory is "IsCustomContent" in sourceState and destState', () => {
    component.destSelectedCategory = 'IsCustomContent';
    component.srcSelectedCategory = 'IsCustomContent';

    const result = component.validatePasteScenario();

    expect(result).toBe(false);
  });

  it('should return true if same clearance', () => {
    component.addFittingState.systemList = [
      {
        name: 'System1',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
      {
        name: 'System2',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
    ];
    component.destSelectedSystem = 'System2';
    component.srcSelectedSystem = 'System1';
    component.destSelectedCategory = 'Ladder Cable Tray';
    component.srcSelectedCategory = 'Ladder Cable Tray';
    component.copiedItemInfo = new PastedItemsInfo();
    component.copiedItemInfo.category = 'Ladder Cable Tray';

    const result = component.validatePasteScenario();

    expect(result).toBe(true);
  });

  it('should return false and set warningMsg if not same clearance', () => {
    component.addFittingState.systemList = [
      {
        name: 'System1',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
      {
        name: 'System2',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: true,
      },
    ];
    component.destSelectedSystem = 'System2';
    component.srcSelectedSystem = 'System1';
    component.destSelectedCategory = 'Ladder Cable Tray';
    component.srcSelectedCategory = 'Ladder Cable Tray';
    component.copiedItemInfo = new PastedItemsInfo();
    component.copiedItemInfo.category = 'Cable Tray';

    const result = component.validatePasteScenario();

    expect(result).toBeFalsy();
    expect(component.warningMsg).toBe(GlobalConstants.ClearanceSystemTypeMisMatch);
  });

  it('should populate copiedItemList correctly', () => {
    component.selectedItems = [item1, item2];
    component.srcSelectedSystem = 'System1';
    component.destSelectedSystem = 'System2';
    component.srcSelectedCategory = 'Category1';
    component.destSelectedCategory = 'Category1';

    component.getSelectedItemsDetails();

    expect(component.copiedItemList.length).toBe(2);
    component.copiedItemList.forEach((itemInfo, index) => {
      expect(itemInfo.copiedItem).toBe(component.selectedItems[index]);
      expect(itemInfo.srcSystemName).toBe('System1');
      expect(itemInfo.destSystemName).toBe('System2');
      expect(itemInfo.category).toBe('Category1');
    });
  });
  it('should check if fitting already exists in destination', () => {
    const replaceResponse: PastedItemsInfo[] = [
      {
        isCancel: false,
        isReplace: false,
        isReplaceAll: false,
        copiedItem: item1,
        srcSystemName: 'System1',
        destSystemName: 'System2',
        category: 'Ladder Cable Tray',
        isDuplicate: true,
        destCategory: 'destCategory',
        isDestCustomContent: 'false',
      },
    ];
    component.categoryMenuItems = [
      { label: GlobalConstants.CreateCategory, disabled: false },
      { label: GlobalConstants.RenameCategory, disabled: false },
      { label: GlobalConstants.RemoveCategory, disabled: false },
    ];
    component.categoryMenuItems = [
      { label: GlobalConstants.CreateCategory, disabled: false },
      { label: GlobalConstants.RenameCategory, disabled: false },
      { label: GlobalConstants.RemoveCategory, disabled: false },
    ];
    component.srcSelectedSystem = 'System1';
    component.destSelectedSystem = 'System2';
    component.srcSelectedCategory = 'Category1';
    component.destSelectedCategory = 'Category1';
    component.addFittingState.fittingList = [item1];
    jest.spyOn(component, 'resetItemStyle');
    const viewChild = { resetStyle: jest.fn() } as any;
    component.categoryScope = viewChild;
    const emitSpy = jest.spyOn(component.showDuplicateError, 'emit');
    jest.spyOn(mockFacade, 'checkForDuplicateItems').mockReturnValue(replaceResponse);
    component.copiedItemInfo = new PastedItemsInfo();

    component.checkForDuplicateItems();

    expect(component.warningMsg).toBe("'Test Name'already exists. Do you want to replace?");
    expect(emitSpy).toHaveBeenCalledWith(replaceResponse);
  });

  it('should remove fitting', () => {
    jest.spyOn(component, 'resetItemStyle');
    const viewChild = { resetStyle: jest.fn() } as any;
    component.categoryScope = viewChild;
    const removeFittingSpy = jest.spyOn(component, 'removeItem');

    component.removeItem(item1);

    expect(removeFittingSpy).toHaveBeenCalledWith(item1);
  });

  it('should update observables and call facade.updateLocalStorage', () => {
    component.categoryMenuItems = [
      { label: GlobalConstants.CreateCategory, disabled: false },
      { label: GlobalConstants.RenameCategory, disabled: false },
      { label: GlobalConstants.RemoveCategory, disabled: false },
    ];
    component.addFittingState.selectedCategory = 'Category1';
    component.addFittingState.selectedSystem = 'System1';
    jest.spyOn(mockFacade, 'notifyGetFittingsListAction').mockReturnValue([item1]);
    const spy = jest.spyOn(component, 'onCategoryChanged');
    const spyUpdateLocalStorage = jest.spyOn(mockFacade, 'updateLocalStorage');
    const mockFittingsList = [item1, item2];

    mockFacade.getFittings = jest.fn().mockReturnValue(mockFittingsList);

    component.updateStatus();

    expect(spy).toHaveBeenCalledWith({ value: 'Category1', event: 'event from storage event listener' });
    expect(spyUpdateLocalStorage).toHaveBeenCalledWith(GlobalConstants.SrcCopiedItems, []);
    expect(spyUpdateLocalStorage).toHaveBeenCalledWith(GlobalConstants.ReplaceItemsUpdate, []);
  });

  it('should update status', () => {
    component.addFittingState.selectedSystem = 'System1';
    component.addFittingState.selectedCategory = 'Category1';
    jest.spyOn(mockFacade, 'notifyGetFittingsListAction').mockReturnValue([item1]);
    jest.spyOn(component, 'onCategoryChanged')
    const updateStatusSpy = jest.spyOn(component, 'updateStatus').mockImplementation();

    component.updateStatus();

    expect(updateStatusSpy).toHaveBeenCalled();
  });

  it('should update local storage for copy keys', () => {
    const spy = jest.spyOn(mockFacade, 'updateLocalStorage');

    component.updateLocalStorageCopy();

    expect(spy).toHaveBeenCalledWith(GlobalConstants.CopiedItems, []);
    expect(spy).toHaveBeenCalledWith(GlobalConstants.SrcCopiedItems, []);
    expect(spy).toHaveBeenCalledWith(GlobalConstants.ReplaceItemsUpdate, []);
  });
});
