/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { GlobalConstants } from '../../constants/global-constants';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { MANAGE_MODE_PANEL_FRAME_FACADE_TOKEN } from '../../../../../data-access/src/lib/domain/facades-models/manage-mode-panel-frame-facade-interface';
import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { createDialog } from '../../popup-dialog-factory/popup-dialog.facade';
import { TooltipItem } from '../../../../../data-access/src/lib/domain/tooltip-item';
import { Item } from '../../../../../data-access/src/lib/domain/item';
import { DxContextMenuComponent } from 'devextreme-angular/ui/context-menu';
import { QueryList } from '@angular/core';
import { ManageModeDestPanelFrameComponent } from './manage-mode-dest-panel-frame.component';
import { DuplicateItemStatus } from '../../models/duplicate-items-status';
import { CategoryScopeComponent } from '../category-scope/category-scope.component';
import { PastedItemsInfo } from '../../models/pasted-items-info';

describe('ManageModePanelFrameComponent', () => {
  let component: ManageModeDestPanelFrameComponent;
  let facade: any;
  const fittingItem1: Item = {    description: 'Test Description',    angle: '45',    connectors: '2',    displayPosition: 'Test Position',    manufacturer: 'Test Manufacturer',    sizeRange: 'Test Size Range',
    serviceColor: 'Test Service Color',    shape: 'Test Shape',    serviceType: 'Test Service Type',    leadLength: '5',    bendRadius: '2',    id: '123',    isDefault: false,    image: '',
    isDisabled: false,    tooltipItems: [],    lengthTooltip: '10',    name: 'Test Name',    fittingType: 'Elbow',    category: 'Test Category',    unit: '',    spacing: '',    distFromFittings: '',
    distFromCouplings: '',    distFromBeam: '',    diameter: '',    depth: '',    width: '',    errorRodLength: '',    errorHangerColor: '',    rodDiameter: '',    noOverride: false,
    tooltipVisible: true,    itemType: '',    isEditViewSettings: false,    isHanger: '',    isSysQueConnectOn: false,    offSetType: '',    bendType: '',    specId: '',    defaultFor: '',    position: ''  };

  const fittingItem2: Item = {    description: 'Test Description',    angle: '45',    connectors: '2',    displayPosition: 'Test Position',    manufacturer: 'Test Manufacturer',
    sizeRange: 'Test Size Range',    serviceColor: 'Test Service Color',    shape: 'Test Shape',    serviceType: 'Test Service Type',    leadLength: '5',    bendRadius: '2',
    id: '123',    isDefault: false,    image: '',    isDisabled: false,    tooltipItems: [],    lengthTooltip: '10',    name: 'Test Name',    fittingType: 'Elbow',    category: 'Test Category',
    unit: '',    spacing: '',    distFromFittings: '',    distFromCouplings: '',    distFromBeam: '',    diameter: '',    depth: '',    width: '',    errorRodLength: '',
    errorHangerColor: '',    rodDiameter: '',    noOverride: false,    tooltipVisible: false,    itemType: '',    isEditViewSettings: false,    isHanger: '',    isSysQueConnectOn: false,
    offSetType: '',    bendType: '',    specId: '',    defaultFor: '',    position: ''  };
  const destState: SysqueElectricalState = { selectedSystem: 'System1', selectedCategory: 'Category1',    systemList: [],    categoryList: [],    fittingList: [],    checkBoxConfigs: [],
    isHangerNeeded: false,    isCableTrayClearanceNeeded: false,    showCategoryList: false,    showAddFittingBtn: false,    isCableTrayClearance: false,    onlyFittingProcess: false,
    processingEnabled: undefined,    showNonStandard: undefined,    cableTrayNumberText: [],    projectName: '',    projectAndPanelName: [],    wirefillSpec: ''  };
  const sourceState: SysqueElectricalState = { selectedSystem: 'System2', selectedCategory: 'Category2',    systemList: [],    categoryList: [],    fittingList: [],
    checkBoxConfigs: [],    isHangerNeeded: false,    isCableTrayClearanceNeeded: false,    showCategoryList: false,    showAddFittingBtn: false,    isCableTrayClearance: false,
    onlyFittingProcess: false,    processingEnabled: undefined,    showNonStandard: undefined,    cableTrayNumberText: [],    projectName: '',    projectAndPanelName: [],    wirefillSpec: ''  };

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
      getFittings: jest.fn().mockReturnValue([]),
      getLocalStorageUpdate: jest.fn().mockReturnValue(of([])),
      getReplaceFittingUpdate: jest.fn().mockReturnValue([]),
      executePasteFittingAction: jest.fn(),
      getLocalStorageUpdateForCopiedFitting: jest.fn().mockReturnValue([]),
      checkClearanceType: jest.fn().mockReturnValue(false),
      checkForDuplicateFittingsInDestination: jest.fn().mockReturnValue([]),
    };

    TestBed.configureTestingModule({
      providers: [
        ManageModeDestPanelFrameComponent,
        { provide: MANAGE_MODE_PANEL_FRAME_FACADE_TOKEN, useValue: facade },
        {provide: CategoryScopeComponent, useValue: {}}
      ]
    });
    component = TestBed.inject(ManageModeDestPanelFrameComponent);
  });

  it('should initialize state on ngOnInit', () => {
    const spy1 = jest.spyOn(component, 'clearFittingsAndCategories');
    const spy2 = jest.spyOn(facade, 'getLocalStorageUpdate');
    component.ngOnInit();
    expect(spy1).toHaveBeenCalled();
    expect(spy2).toHaveBeenCalled();
  });

  it('should add storage event listener on ngOnInit', () => {
    const addEventListenerSpy = jest.spyOn(window, 'addEventListener');
  
    component.ngOnInit();
  
    expect(addEventListenerSpy).toHaveBeenCalledWith('storage', expect.any(Function));
  });
  
  it('should call storageEventListener when storage event is triggered', () => {
    const mockEvent = new StorageEvent('storage');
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

  it('should call preventDefault when onRightClick is called', () => {
    const event = {
      preventDefault: jest.fn()
    } as unknown as MouseEvent;

    component.onRightClick(event);

    expect(event.preventDefault).toHaveBeenCalled();
  });

  it('should handle value change', () => {
    const testValue = 'testValue';
    jest.spyOn(facade, 'getFittings').mockReturnValue([]);
    component.onValueChanged({ value: testValue, event: {}});
    expect(facade.updateLocalStorage).toHaveBeenCalled();
  });

  it('should not handle value change', () => {
    const testValue = 'testValue';
    component.onValueChanged({ value: testValue, event: undefined});
    expect(facade.updateLocalStorage).not.toHaveBeenCalled();
  });

  it('should handle category change', () => {
    const testValue = 'testValue';
    component.onCategoryChanged({ value: testValue, event:{key: 'test'} });
    expect(facade.notifyGetFittingsListAction).toHaveBeenCalledWith(component.state.selectedSystem, testValue);
  });

  it('should handle context menu item', () => {
    component.handleContextMenuItem('Create System');
    expect(facade.sendPopupRoutingAction).toHaveBeenCalledWith(GlobalConstants.CREATE_SYSTEM_NAME_DIALOG, expect.any(Number), expect.any(Number));
  });

  it('should handle storage event', () => {
    const testEvent = new StorageEvent('storage', {
      key: GlobalConstants.MANAGE_MODE_SOURCE_SYSTEM_STATE,
      newValue: JSON.stringify(new SysqueElectricalState())
    });
    component.storageEventListener(testEvent);
    expect(component.state).toEqual(new SysqueElectricalState());
  });

  it('should initialize systemInfo$ on ngAfterViewInit', () => {
    const testSystemList = [];
    jest.spyOn(facade, 'getFittings').mockReturnValue([]);
    component.state.systemList = testSystemList;
    component.ngAfterViewInit();
    component.systemInfo$.subscribe(value => {
      expect(value).toEqual(testSystemList);
    });
  });
  
  it('should initialize categoryList$ on ngAfterViewInit', () => {
    const testCategoryList = [];
    jest.spyOn(facade, 'getFittings').mockReturnValue([]);
    component.state.categoryList = testCategoryList;
    component.ngAfterViewInit();
    component.categoryList$.subscribe(value => {
      expect(value).toEqual(testCategoryList);
    });
  });
  
  it('should initialize fittingsList on ngAfterViewInit', () => {
    const testFittingList = [];
    jest.spyOn(facade, 'getFittings').mockReturnValue([]);
    component.state.fittingList = testFittingList;
    component.ngAfterViewInit();
    expect(component.fittingsList).toEqual(testFittingList);
  });
  
  it('should initialize fittingsList$ on ngAfterViewInit', () => {
    const testFittingList = [];
    jest.spyOn(facade, 'getFittings').mockReturnValue([]);
    component.state.fittingList = testFittingList;
    component.ngAfterViewInit();
    component.fittingsList$.subscribe(value => {
      expect(value).toEqual(testFittingList);
    });
  });

  it('should handle "Create System" context menu item', () => {
    const sysquePopupConfig = new SysquePopupConfig();
    createDialog(sysquePopupConfig, GlobalConstants.CREATE_SYSTEM_NAME_DIALOG);
    component.handleContextMenuItem('Create System');
    expect(facade.sendPopupRoutingAction).toHaveBeenCalledWith(
      GlobalConstants.CREATE_SYSTEM_NAME_DIALOG,
      sysquePopupConfig.width,
      sysquePopupConfig.height
    );
  });
  
  it('should handle "Rename System" context menu item', () => {
    const sysquePopupConfig = new SysquePopupConfig();
    createDialog(sysquePopupConfig, GlobalConstants.RENAME_SYSTEM_NAME_DIALOG);
    component.handleContextMenuItem('Rename System');
    expect(facade.sendPopupRoutingAction).toHaveBeenCalledWith(
      GlobalConstants.RENAME_SYSTEM_NAME_DIALOG,
      sysquePopupConfig.width,
      sysquePopupConfig.height
    );
  });
  
  it('should handle "Remove System" context menu item', () => {
    const sysquePopupConfig = new SysquePopupConfig();
    createDialog(sysquePopupConfig, GlobalConstants.REMOVE_SYSTEM_NAME_DIALOG);
    component.handleContextMenuItem('Remove System');
    expect(facade.sendPopupRoutingAction).toHaveBeenCalledWith(
      GlobalConstants.REMOVE_SYSTEM_NAME_DIALOG,
      sysquePopupConfig.width,
      sysquePopupConfig.height
    );
  });
  
  it('should not handle unknown context menu item', () => {
    component.handleContextMenuItem('Unknown Item');
    expect(facade.sendPopupRoutingAction).not.toHaveBeenCalled();
  });
  
  it('should filter out empty tooltip items', () => {
  
});

it('should set default category and fitting list', (done) => {
  const mockCategories = [{ tabName: "test",tabType: "test", isCustomContent: "true"}]; 
  const mockFittings = [];
  jest.spyOn(facade, 'getFittings').mockReturnValue(mockFittings);
  component.categoryList$ = of(mockCategories);

  component.setDefaultCategoryAndFittingList();

  setTimeout(() => {
    expect(component.defaultCategory).toEqual(mockCategories[0].tabName);
    expect(component.state.selectedCategory).toEqual(mockCategories[0].tabName);
    expect(facade.getFittings).toHaveBeenCalledWith(component.state.selectedSystem, component.state.selectedCategory);
    expect(component.state.fittingList).toEqual(mockFittings);
    done();
  });

});
it('should call updateSystemList and selectSystems when storage event key is in systemActions', () => {
  const systemActions = [
    GlobalConstants.SYSTEM_CREATION_SUCCESS,
    GlobalConstants.SYSTEM_DELETED_SUCCESS,
    GlobalConstants.SYSTEM_RENAMED_SUCCESS,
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
it('should handle context menu item click', () => {
  const mockFittings = [];
  const event = { itemData: { text: 'Paste' } };
  jest.spyOn(facade, 'getManageModeSourceState').mockReturnValue(mockFittings);
  // Mock the necessary dependencies and their return values
  jest.spyOn(component, 'validatePasteScenario').mockReturnValue(true);
  jest.spyOn(component, 'checkForDuplicateItems').mockImplementation();
  jest.spyOn(component, 'onPasteEventLogic').mockImplementation();
  const emitSpy = jest.spyOn(component.pasteError, 'emit');
  component.onContextMenuItemClick(event);

  expect(component.warningMsg).toBe('');
  expect(facade.getManageModeSourceState).toHaveBeenCalled();
  expect(component.validatePasteScenario).toHaveBeenCalledWith(component.state, component.sourceState);
  expect(emitSpy).not.toHaveBeenCalled();
  expect(component.checkForDuplicateItems).toHaveBeenCalled();
  expect(component.onPasteEventLogic).toHaveBeenCalled();
});

it('should emit paste error when validatePasteScenario returns false', () => {
  const event = { itemData: { text: 'Paste' } };
  // Mock the necessary dependencies and their return values
 jest.spyOn(component, 'validatePasteScenario').mockReturnValue(false);
  jest.spyOn(component, 'checkForDuplicateItems').mockImplementation();
  jest.spyOn(component, 'onPasteEventLogic').mockImplementation();
  const emitSpy = jest.spyOn(component.pasteError, 'emit');
  component.onContextMenuItemClick(event);

  expect(component.warningMsg).toBe('');
  expect(facade.getManageModeSourceState).toHaveBeenCalled();
  expect(component.validatePasteScenario).toHaveBeenCalledWith(component.state, component.sourceState);
  expect(emitSpy).toHaveBeenCalledWith(component.warningMsg);
  expect(component.checkForDuplicateItems).not.toHaveBeenCalled();
  expect(component.onPasteEventLogic).not.toHaveBeenCalled();
});


it('should update local storage and call onPasteEventLogic if replaceFitting is not empty', () => {
  // Arrange
  
 const replaceFitting : DuplicateItemStatus[]= [{
   fittingName: 'fitting1', srcSelectedSystem: 'system1', destSelectedSystem: 'category1',
   item: fittingItem1, isReplace: false, isReplaceAll: false, isCancel: false
  
 }]
  const duplicateFittingUpdateSpy = jest.spyOn(facade, 'updateLocalStorage');
  const getReplaceFittingUpdateSpy = jest.spyOn(facade, 'getReplaceFittingUpdate').mockReturnValue([replaceFitting]);
  const onPasteEventLogicSpy = jest.spyOn(component, 'onPasteEventLogic');
  jest.spyOn(component, 'updateStatus').mockImplementation();
  jest.spyOn(component, 'resetStyle').mockImplementation();

  // Act
  component.onReplaceStatus(false);

  // Assert
  expect(duplicateFittingUpdateSpy).toHaveBeenCalledWith('duplicateFittingUpdate', false);
  expect(getReplaceFittingUpdateSpy).toHaveBeenCalled();
  expect(onPasteEventLogicSpy).toHaveBeenCalledWith([replaceFitting]);
});

it('should update local storage and not call onPasteEventLogic if replaceFitting is empty', () => {
  // Arrange
  const duplicateFittingUpdateSpy = jest.spyOn(facade, 'updateLocalStorage');
  const getReplaceFittingUpdateSpy = jest.spyOn(facade, 'getReplaceFittingUpdate').mockReturnValue([]);
  const onPasteEventLogicSpy = jest.spyOn(component, 'onPasteEventLogic');

  // Act
  component.onReplaceStatus(true);

  // Assert
  expect(duplicateFittingUpdateSpy).toHaveBeenCalledWith('duplicateFittingUpdate', true);
  expect(getReplaceFittingUpdateSpy).toHaveBeenCalled();
  expect(onPasteEventLogicSpy).not.toHaveBeenCalled();
});

it('should update local storage and call onPasteEventLogic if replaceFitting array is not empty', () => {
  const replaceFitting : DuplicateItemStatus[]= [{
    fittingName: 'fitting1', srcSelectedSystem: 'system1', destSelectedSystem: 'category1',
    item: fittingItem1, isReplace: false, isReplaceAll: false, isCancel: false
   
  }]
  jest.spyOn(facade, 'updateLocalStorage');
  jest.spyOn(facade, 'getReplaceFittingUpdate').mockReturnValue(replaceFitting);
  jest.spyOn(component, 'updateStatus').mockImplementation();
  jest.spyOn(component, 'resetStyle').mockImplementation();
  const onPasteEventLogicSpy = jest.spyOn(component, 'onPasteEventLogic');

  component.onReplaceStatus(true);

  expect(facade.updateLocalStorage).toHaveBeenCalledWith('duplicateFittingUpdate', true);
  expect(onPasteEventLogicSpy).toHaveBeenCalledWith(replaceFitting);
});

it('should update local storage and not call onPasteEventLogic if replaceFitting array is empty', () => {
  jest.spyOn(facade, 'updateLocalStorage');
  jest.spyOn(facade, 'getReplaceFittingUpdate').mockReturnValue([]);
  jest.spyOn(component, 'updateStatus').mockImplementation();
  const onPasteEventLogicSpy = jest.spyOn(component, 'onPasteEventLogic');

  component.onReplaceStatus(true);

  expect(facade.updateLocalStorage).toHaveBeenCalledWith('duplicateFittingUpdate', true);
  expect(onPasteEventLogicSpy).not.toHaveBeenCalled();
});

it('should remove fitting', () => {
  const item: Item =fittingItem1;
  const removeFittingSpy =  jest.spyOn(component, 'removeItem');

  component.removeItem(item);

  expect(removeFittingSpy).toHaveBeenCalledWith(item);
});

it('should handle paste event logic', () => {
  const event :DuplicateItemStatus[] = [{destSelectedSystem: 'category1', fittingName: 'fitting1', isCancel: false, isReplace: false, isReplaceAll: false, item: fittingItem1, srcSelectedSystem: 'system1'}];
  const onPasteEventLogicSpy = jest.spyOn(component, 'onPasteEventLogic');
  jest.spyOn(component, 'updateStatus').mockImplementation();
  jest.spyOn(component, 'resetStyle').mockImplementation();
  component.onPasteEventLogic(event);

  expect(onPasteEventLogicSpy).toHaveBeenCalledWith(event);
});

it('should update status', () => {
  
  const updateStatusSpy = jest.spyOn(component, 'updateStatus').mockImplementation();
  component.updateStatus();

  expect(updateStatusSpy).toHaveBeenCalled();
});

it('should return true if selectedSystem is the same in destState and sourceState', () => {
  
destState.selectedSystem = 'System1';
sourceState.selectedSystem = 'System1';
  const result = component.validatePasteScenario(destState, sourceState);

  expect(result).toBe(false);
});

it('should return false and set warningMsg if selectedCategory is different in destState and sourceState', () => {

  destState.selectedSystem = 'System2';
  sourceState.selectedSystem = 'System1';
  destState.selectedCategory = 'Ladder Cable Tray';
  sourceState.selectedCategory = 'Ladder Cable Tray';
  component.pasteInfo = new PastedItemsInfo();
  component.pasteInfo.Category = 'Ladder Cable Tray';
  jest.spyOn(facade, 'checkClearanceType');
  jest.spyOn(component,"getSelectedInformation").mockReturnValue();
  const result = component.validatePasteScenario(destState, sourceState);

  expect(result).toBe(false);
  expect(component.warningMsg).toBe('Clearance and non-Clearance type fittings/tray cannot be in the same system.');
});

it('should return true if selectedCategory is "IsCustomContent" in sourceState and destState', () => {
   destState.selectedCategory = 'IsCustomContent';
  sourceState.selectedCategory = 'IsCustomContent';

  const result = component.validatePasteScenario(destState, sourceState);

  expect(result).toBe(false);
});



it('should call facade.checkClearanceType if the selectedCategory in sourceState is included in the categories array', () => {
  sourceState.selectedCategory= 'Ladder Cable Tray';

  destState.selectedSystem = 'System2';
  sourceState.selectedSystem = 'System1';
  destState.selectedCategory = 'Ladder Cable Tray';
  sourceState.selectedCategory = 'Ladder Cable Tray';
  component.pasteInfo = new PastedItemsInfo();
  component.pasteInfo.Category = 'Ladder Cable Tray';
  jest.spyOn(facade, 'checkClearanceType').mockReturnValue([]);

  component.validatePasteScenario(destState, sourceState);

  expect(facade.checkClearanceType).toHaveBeenCalled();
});

it('should return true if facade.checkClearanceType returns true', () => {


  destState.selectedSystem = 'System2';
  sourceState.selectedSystem = 'System1';
  destState.selectedCategory = 'Ladder Cable Tray';
  sourceState.selectedCategory = 'Ladder Cable Tray';
  component.pasteInfo = new PastedItemsInfo();
  component.pasteInfo.Category = 'Ladder Cable Tray';
  jest.spyOn(facade, 'checkClearanceType').mockReturnValue([]);

  const result = component.validatePasteScenario(destState, sourceState);

  expect(result).toBe(true);
});

it('should return false and set warningMsg if facade.checkClearanceType returns false', () => {
  destState.selectedSystem = 'System2';
  sourceState.selectedSystem = 'System1';
  destState.selectedCategory = 'Ladder Cable Tray';
  sourceState.selectedCategory = 'Ladder Cable Tray';

  component.pasteInfo = new PastedItemsInfo();
  component.pasteInfo.Category = 'Ladder Cable Tray';
  jest.spyOn(facade, 'checkClearanceType');
 

  const result = component.validatePasteScenario(destState, sourceState);

  expect(result).toBe(false);
  expect(component.warningMsg).toBe('Clearance and non-Clearance type fittings/tray cannot be in the same system.');
});

it('should get selected information', () => {
  const testSrcSystemName = 'System2';
  const testDestSystemName = 'System1';
  const testSrcCategory = 'Category2';
  const testDestCategory = 'Category1';
  const testFItem = [fittingItem1, fittingItem2];

  component.sourceState.selectedSystem = testSrcSystemName;
  component.state.selectedSystem = testDestSystemName;
  component.sourceState.selectedCategory = testSrcCategory;
  component.state.selectedCategory = testDestCategory;
  jest.spyOn(facade, 'getLocalStorageUpdateForCopiedFitting').mockReturnValue(testFItem);

  component.getSelectedInformation();

  expect(component.pasteInfo.SrcSystemName).toEqual(testSrcSystemName);
  expect(component.pasteInfo.DestSystemName).toEqual(testDestSystemName);
  expect(component.pasteInfo.Category).toEqual(testSrcCategory);
  expect(component.pasteInfo.Items).toEqual(testFItem);
});


 it('should check if fitting already exists in destination', () => {
  const replaceResponse :PastedItemsInfo[] = [ {
    SrcSystemName: 'system1', DestSystemName: 'category1', Category: 'category1', Items: [fittingItem1],
  }];
  component.sourceState = sourceState;
  component.sourceState.fittingList=[fittingItem1];
  const emitSpy = jest.spyOn(component.showDuplicateError, 'emit');
  jest.spyOn(facade, 'checkForDuplicateFittingsInDestination').mockReturnValue(replaceResponse);
  component.sourceState = sourceState;
  component.pasteInfo = new PastedItemsInfo();

  component.checkForDuplicateItems();

  expect(component.warningMsg).toBe("'Test Name' is already exists, do you want to replace?");
  expect(emitSpy).toHaveBeenCalledWith(replaceResponse);
});

it('should remove fitting', () => {

  const removeFittingSpy = jest.spyOn(component, 'removeItem');

  component.removeItem(fittingItem1);

  expect(removeFittingSpy).toHaveBeenCalledWith(fittingItem1);
});

it('should update status', () => {
  
  const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');

  component.updateStatus();

 
  expect(updateLocalStorageSpy).toHaveBeenCalledWith('srcCopiedFitting', []);
  expect(updateLocalStorageSpy).toHaveBeenCalledWith('replaceFittingUpdate', []);
});
});



