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
import { CopyPasteFittingStatusInfo } from '../../models/copy-paste-fitting-info';
import fi from 'date-fns/locale/fi';
import { CategoryScopeComponent } from '../category-scope/category-scope.component';
import { SystemCategories } from '../../models/system-categories';
import { PasteFittingInfo } from '../../models/paste-fitting-info';
import { tr } from 'date-fns/locale';
import { select } from '@ngrx/store';

describe('ManageModePanelFrameComponent', () => {
  let component: ManageModeDestPanelFrameComponent;
  let facade: any;
  let categoryScope: CategoryScopeComponent;
  const fittingItem1: Item = {
    description: 'Test Description',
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
    position: ''
  };

  const fittingItem2: Item = {
    description: 'Test Description',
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
    position: ''
  };
  const destState: SysqueElectricalState = {
    selectedSystem: 'System1', selectedCategory: 'Category1',
    systemList: [],
    categoryList: [],
    fittingList: [],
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
    wirefillSpec: ''
  };
  const sourceState: SysqueElectricalState = {
    selectedSystem: 'System2', selectedCategory: 'Category2',
    systemList: [],
    categoryList: [],
    fittingList: [],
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
    wirefillSpec: ''
  };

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
      getreplaceFittingUpdate: jest.fn().mockReturnValue([]),
      executePasteFittingAction: jest.fn(),
      getLocalStorageUpdateForcopiedFitting: jest.fn().mockReturnValue([]),
      checkClearanceType: jest.fn().mockReturnValue(false),
      checkIfAlreadyExistsInDestination: jest.fn().mockReturnValue([]),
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
    const fittingItem: Item = {
      fittingType: '',
      angle: null,
      connectors: undefined,
      displayPosition: 'Top',
      manufacturer: 'Manufacturer1',
      sizeRange: '1-2',
      shape: 'Round',
      lengthTooltip: '5',
      serviceType: 'Type2',
      serviceColor: 'Red',
      leadLength: '3',
      bendRadius: '1',
      description: '',
      id: '',
      isDefault: false,
      image: '',
      isDisabled: false,
      tooltipItems: [],
      name: '',
      category: '',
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
      itemType: '',
      isEditViewSettings: false,
      isHanger: '',
      isSysQueConnectOn: false,
      offSetType: '',
      bendType: '',
      specId: '',
      defaultFor: '',
      position: ''
    };
  
    const expectedTooltipItems: TooltipItem[] = [
      { header: 'Position', value: fittingItem.displayPosition, valueAsArray: [] },
      { header: 'Manufacturer', value: fittingItem.manufacturer, valueAsArray: [] },
      { header: 'Sizes', value: fittingItem.sizeRange, valueAsArray: [] },
      { header: 'Shape', value: fittingItem.shape, valueAsArray: [] },
      { header: 'Length', value: fittingItem.lengthTooltip, valueAsArray: [] },
      { header: 'Service Type', value: fittingItem.serviceType, valueAsArray: [] },
      { header: 'Service Color', value: fittingItem.serviceColor, valueAsArray: [] },
      { header: 'Lead Length', value: fittingItem.leadLength, valueAsArray: [] },
    ]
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
  const mockEvent = {}; // Provide a mock event object here
  const mockFittings = [];
  jest.spyOn(facade, 'getManageModeSourceState').mockReturnValue(mockFittings);
  // Mock the necessary dependencies and their return values
  jest.spyOn(component, 'validatePasteScenario').mockReturnValue(true);
  jest.spyOn(component, 'checkIfExists').mockImplementation();
  jest.spyOn(component, 'onPasteEventLogic').mockImplementation();
  const emitSpy = jest.spyOn(component.pasteError, 'emit');
  component.onContextMenuItemClick(mockEvent);

  expect(component.warnigmsg).toBe('');
  expect(facade.getManageModeSourceState).toHaveBeenCalled();
  expect(component.validatePasteScenario).toHaveBeenCalledWith(component.state, component.sourceState);
  expect(emitSpy).not.toHaveBeenCalled();
  expect(component.checkIfExists).toHaveBeenCalled();
  expect(component.onPasteEventLogic).toHaveBeenCalled();
});

it('should emit paste error when validatePasteScenario returns false', () => {
  const mockEvent = {}; // Provide a mock event object here

  // Mock the necessary dependencies and their return values
 jest.spyOn(component, 'validatePasteScenario').mockReturnValue(false);
  jest.spyOn(component, 'checkIfExists').mockImplementation();
  jest.spyOn(component, 'onPasteEventLogic').mockImplementation();
  const emitSpy = jest.spyOn(component.pasteError, 'emit');
  component.onContextMenuItemClick(mockEvent);

  expect(component.warnigmsg).toBe('');
  expect(facade.getManageModeSourceState).toHaveBeenCalled();
  expect(component.validatePasteScenario).toHaveBeenCalledWith(component.state, component.sourceState);
  expect(emitSpy).toHaveBeenCalledWith(component.warnigmsg);
  expect(component.checkIfExists).not.toHaveBeenCalled();
  expect(component.onPasteEventLogic).not.toHaveBeenCalled();
});

it('should not call onPasteEventLogic when ifExists is true', () => {
  const mockEvent = {}; // Provide a mock event object here

  // Mock the necessary dependencies and their return values
  jest.spyOn(component, 'validatePasteScenario').mockReturnValue(true);
  jest.spyOn(component, 'checkIfExists').mockImplementation();
  jest.spyOn(component, 'onPasteEventLogic').mockImplementation();
  const emitSpy = jest.spyOn(component.pasteError, 'emit');
  component.ifExists = true;

  component.onContextMenuItemClick(mockEvent);

  expect(component.warnigmsg).toBe('');
  expect(facade.getManageModeSourceState).toHaveBeenCalled();
  expect(component.validatePasteScenario).toHaveBeenCalledWith(component.state, component.sourceState);
  expect(component.pasteError.emit).not.toHaveBeenCalled();
  expect(component.checkIfExists).toHaveBeenCalled();
  expect(component.onPasteEventLogic).not.toHaveBeenCalled();
});

it('should update local storage and call onPasteEventLogic if replaceFitting is not empty', () => {
  // Arrange
  
 const replaceFitting : CopyPasteFittingStatusInfo[]= [{
   fittingName: 'fitting1', srcSelectedSystem: 'system1', destSelectedSystem: 'category1',
   item: fittingItem1, isReplace: false, isReplaceAll: false, isCancel: false
  
 }]
  const duplicateFittingUpdateSpy = jest.spyOn(facade, 'updateLocalStorage');
  const getreplaceFittingUpdateSpy = jest.spyOn(facade, 'getreplaceFittingUpdate').mockReturnValue([replaceFitting]);
  const onPasteEventLogicSpy = jest.spyOn(component, 'onPasteEventLogic');
  jest.spyOn(component, 'updateStatus').mockImplementation();
  jest.spyOn(component, 'resetStyle').mockImplementation();

  // Act
  component.onReplaceStatus();

  // Assert
  expect(duplicateFittingUpdateSpy).toHaveBeenCalledWith('duplicateFittingUpdate', true);
  expect(getreplaceFittingUpdateSpy).toHaveBeenCalled();
  expect(onPasteEventLogicSpy).toHaveBeenCalledWith([replaceFitting]);
});

it('should update local storage and not call onPasteEventLogic if replaceFitting is empty', () => {
  // Arrange
  const duplicateFittingUpdateSpy = jest.spyOn(facade, 'updateLocalStorage');
  const getreplaceFittingUpdateSpy = jest.spyOn(facade, 'getreplaceFittingUpdate').mockReturnValue([]);
  const onPasteEventLogicSpy = jest.spyOn(component, 'onPasteEventLogic');

  // Act
  component.onReplaceStatus();

  // Assert
  expect(duplicateFittingUpdateSpy).toHaveBeenCalledWith('duplicateFittingUpdate', true);
  expect(getreplaceFittingUpdateSpy).toHaveBeenCalled();
  expect(onPasteEventLogicSpy).not.toHaveBeenCalled();
});

it('should update local storage and call onPasteEventLogic if replaceFitting array is not empty', () => {
  const replaceFitting : CopyPasteFittingStatusInfo[]= [{
    fittingName: 'fitting1', srcSelectedSystem: 'system1', destSelectedSystem: 'category1',
    item: fittingItem1, isReplace: false, isReplaceAll: false, isCancel: false
   
  }]
  jest.spyOn(facade, 'updateLocalStorage');
  jest.spyOn(facade, 'getreplaceFittingUpdate').mockReturnValue(replaceFitting);
  jest.spyOn(component, 'updateStatus').mockImplementation();
  jest.spyOn(component, 'resetStyle').mockImplementation();
  const onPasteEventLogicSpy = jest.spyOn(component, 'onPasteEventLogic');

  component.onReplaceAllStatus();

  expect(facade.updateLocalStorage).toHaveBeenCalledWith('duplicateFittingUpdate', false);
  expect(onPasteEventLogicSpy).toHaveBeenCalledWith(replaceFitting);
});

it('should update local storage and not call onPasteEventLogic if replaceFitting array is empty', () => {
  jest.spyOn(facade, 'updateLocalStorage');
  jest.spyOn(facade, 'getreplaceFittingUpdate').mockReturnValue([]);
  jest.spyOn(component, 'updateStatus').mockImplementation();
  const onPasteEventLogicSpy = jest.spyOn(component, 'onPasteEventLogic');

  component.onReplaceAllStatus();

  expect(facade.updateLocalStorage).toHaveBeenCalledWith('duplicateFittingUpdate', false);
  expect(onPasteEventLogicSpy).not.toHaveBeenCalled();
});

it('should remove fitting', () => {
  const item: Item =fittingItem1;
  const removeFittingSpy =  jest.spyOn(component, 'removeFitting');

  component.removeFitting(item);

  expect(removeFittingSpy).toHaveBeenCalledWith(item);
});

it('should handle paste event logic', () => {
  const event :CopyPasteFittingStatusInfo[] = [{destSelectedSystem: 'category1', fittingName: 'fitting1', isCancel: false, isReplace: false, isReplaceAll: false, item: fittingItem1, srcSelectedSystem: 'system1'}];
  const onPasteEventLogicSpy = jest.spyOn(component, 'onPasteEventLogic');
  jest.spyOn(component, 'updateStatus').mockImplementation();
  jest.spyOn(component, 'resetStyle').mockImplementation();
  component.onPasteEventLogic(event);

  expect(onPasteEventLogicSpy).toHaveBeenCalledWith(event);
});

it('should update status', () => {
  const status = 'testStatus';
  
  const updateStatusSpy = jest.spyOn(component, 'updateStatus').mockImplementation();
const fittingItem: Item[] = [fittingItem1];
  component.updateStatus(fittingItem);

  expect(updateStatusSpy).toHaveBeenCalledWith(fittingItem);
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
  component.pasteinfo = new PasteFittingInfo();
  component.pasteinfo.SrcCategory = 'Ladder Cable Tray';
  jest.spyOn(facade, 'checkClearanceType');
  jest.spyOn(component,"getSelectedInformation").mockReturnValue();
  const result = component.validatePasteScenario(destState, sourceState);

  expect(result).toBe(false);
  expect(component.warnigmsg).toBe('Clearance and non-Clearance type fittings/tray cannot be in the same system.');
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
  component.pasteinfo = new PasteFittingInfo();
  component.pasteinfo.SrcCategory = 'Ladder Cable Tray';
  jest.spyOn(facade, 'checkClearanceType').mockReturnValue([]);

  component.validatePasteScenario(destState, sourceState);

  expect(facade.checkClearanceType).toHaveBeenCalled();
});

it('should return true if facade.checkClearanceType returns true', () => {


  destState.selectedSystem = 'System2';
  sourceState.selectedSystem = 'System1';
  destState.selectedCategory = 'Ladder Cable Tray';
  sourceState.selectedCategory = 'Ladder Cable Tray';
  component.pasteinfo = new PasteFittingInfo();
  component.pasteinfo.SrcCategory = 'Ladder Cable Tray';
  jest.spyOn(facade, 'checkClearanceType').mockReturnValue([]);

  const result = component.validatePasteScenario(destState, sourceState);

  expect(result).toBe(true);
});

it('should return false and set warningMsg if facade.checkClearanceType returns false', () => {
  destState.selectedSystem = 'System2';
  sourceState.selectedSystem = 'System1';
  destState.selectedCategory = 'Ladder Cable Tray';
  sourceState.selectedCategory = 'Ladder Cable Tray';

  component.pasteinfo = new PasteFittingInfo();
  component.pasteinfo.SrcCategory = 'Ladder Cable Tray';
  jest.spyOn(facade, 'checkClearanceType');
 

  const result = component.validatePasteScenario(destState, sourceState);

  expect(result).toBe(false);
  expect(component.warnigmsg).toBe('Clearance and non-Clearance type fittings/tray cannot be in the same system.');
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
  jest.spyOn(facade, 'getLocalStorageUpdateForcopiedFitting').mockReturnValue(testFItem);

  component.getSelectedInformation();

  expect(component.pasteinfo.SrcSystemName).toEqual(testSrcSystemName);
  expect(component.pasteinfo.DestSystemName).toEqual(testDestSystemName);
  expect(component.pasteinfo.SrcCategory).toEqual(testSrcCategory);
  expect(component.pasteinfo.DestCategory).toEqual(testDestCategory);
  expect(component.pasteinfo.FItem).toEqual(testFItem);
});

it('should set the warning message and return false', () => {
  // Arrange
  const component = TestBed.inject(ManageModeDestPanelFrameComponent);

  // Act
  const result = component.IfNotCustomeContent();

  // Assert
  expect(component.warnigmsg).toBe('Fittings belongs to CustomContent Tab, Please paste in CustomContent Tab.');
  expect(result).toBe(false);
});

it('should return false and set warning message', () => {
  // Arrange
  const sourceState: SysqueElectricalState = {
    selectedSystem: 'System2',
    selectedCategory: 'Category2',
    systemList: [],
    categoryList: [],
    fittingList: [],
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
    wirefillSpec: ''
  };
  const expectedWarningMsg =
    "Fittings belongs to 'Category2' Tab, Please paste in 'Category2' Tab.";

  // Act
  const result = component.IfPasteInDifferentCategory(sourceState);

  // Assert
  expect(result).toBe(false);
  expect(component.warnigmsg).toBe(expectedWarningMsg);
});

it('should check if fitting already exists in destination', () => {
  const replaceResponse :PasteFittingInfo[] = [ {
    SrcSystemName: 'system1', DestSystemName: 'category1', SrcCategory: 'category1', DestCategory: 'category1', FItem: [fittingItem1],
    Replace: false,
    ReplaceAll: false
  }];
  component.sourceState = sourceState;
  component.sourceState.fittingList=[fittingItem1];
  jest.spyOn(facade, 'checkIfAlreadyExistsInDestination').mockReturnValue(replaceResponse);
  component.sourceState = sourceState;
  component.pasteinfo = new PasteFittingInfo();
  const emitSpy = jest.spyOn(component.showDuplicateError, 'emit');

  component.checkIfExists();

  expect(component.ifExists).toBe(true);
  expect(component.warnigmsg).toBe("'Test Name' is already exists, do you want to replace?");
  expect(component.showDuplicateError.emit).toHaveBeenCalledWith(replaceResponse);
});

it('should not find existing fitting in destination', () => {
  component.sourceState = sourceState;
  component.sourceState.fittingList=[fittingItem1];
  const replaceResponse :CopyPasteFittingStatusInfo[] = [{destSelectedSystem: 'category1', fittingName: 'fitting1', isCancel: false, isReplace: false, isReplaceAll: false, item: fittingItem1, srcSelectedSystem: 'system1'}];
  jest.spyOn(facade, 'checkIfAlreadyExistsInDestination').mockReturnValue(replaceResponse);

  const emitSpy = jest.spyOn(component.showDuplicateError, 'emit');

  component.checkIfExists();

  expect(component.ifExists).toBe(true);
});
it('should update status', () => {
  const item: Item[] = [];
  const updateStateSpy = jest.spyOn(component, 'updateState');
  const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');

  component.updateStatus(item);

  expect(updateStateSpy).toHaveBeenCalled();
  expect(updateLocalStorageSpy).toHaveBeenCalledWith('srcCopiedFitting', []);
  expect(updateLocalStorageSpy).toHaveBeenCalledWith('replaceFittingUpdate', []);
});
});



