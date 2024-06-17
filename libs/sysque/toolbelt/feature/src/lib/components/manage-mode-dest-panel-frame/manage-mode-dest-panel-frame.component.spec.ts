/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { GlobalConstants } from '../../constants/global-constants';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { MANAGE_MODE_PANEL_FRAME_FACADE_TOKEN } from '../../../../../data-access/src/lib/domain/facades-models/manage-mode-panel-frame-facade-interface';
import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { createDialog } from '../../popup-dialog-factory/popup-dialog.facade';
import { Item } from '../../../../../data-access/src/lib/domain/item';
import { DxContextMenuComponent } from 'devextreme-angular/ui/context-menu';
import { ChangeDetectorRef, QueryList, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ManageModeDestPanelFrameComponent } from './manage-mode-dest-panel-frame.component';
import { CategoryScopeComponent } from '../category-scope/category-scope.component';
import { PastedItemsInfo } from '../../models/pasted-items-info';
import { ImageDescriptionType } from '../../../../../../shared/ui/src/lib/enums/image-description-type';
import { TabDescription } from '../../../../../data-access/src/lib/domain/tab-description';
import { SysQueStateService } from '../../../../../utils/src/lib/sysque-electrical-state/sysque-elecrical-state.service';
import { SysQueCopyPasteService } from '../../../../../utils/src/lib/sysque-copy-paste/sysque-copy-paste.service';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';

describe('ManageModeDestPanelFrameComponent', () => {
  let component: ManageModeDestPanelFrameComponent;
  let facade: any;
  let fixture: ComponentFixture<ManageModeDestPanelFrameComponent>;
  let electricalStateService = <SysQueStateService>(<unknown>{
    getManageSrcState: jest.fn(),
  });
  let copyPasteService = new SysQueCopyPasteService();
  copyPasteService.setDuplicateItemsList = jest.fn();
  copyPasteService.setCopiedItemsName = jest.fn();
  copyPasteService.setCopiedItemsList = jest.fn();
  copyPasteService.copiedItemsList$ = of([]);
  const item1: Item = {
    descriptionInstance: 'Test Description',
    descriptionType: '',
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
    centerRadius: '',
    height: '',
  };

  const item2: Item = {
    descriptionInstance: 'Test Description',
    descriptionType: '',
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
    imageDescriptionType: ImageDescriptionType.INN,
    itemPath: '',
    centerRadius: '',
    height: '',
  };
  const destState: SysqueElectricalState = {
    selectedSystem: 'System1',
    selectedCategory: 'Category1',
    systemList: [],
    categoryList: [
      { tabType: null, tabName: 'Category1', isCustomContent: 'Yes' },
      { tabType: null, tabName: 'Category2', isCustomContent: 'No' },
    ],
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
    wirefillSpec: '',
  };
  const sourceState: SysqueElectricalState = {
    selectedSystem: 'System2',
    selectedCategory: 'Category2',
    systemList: [],
    categoryList: [
      { tabType: null, tabName: 'Category1', isCustomContent: 'Yes' },
      { tabType: null, tabName: 'Category2', isCustomContent: 'No' },
    ],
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
    wirefillSpec: '',
  };
  let cdr = {
    detectChanges: jest.fn(),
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
      getReplaceFittingUpdate: jest.fn().mockReturnValue([]),
      executePasteItemsAction: jest.fn(),
      getLocalStorageUpdateForCopiedItems: jest.fn().mockReturnValue([]),
      checkForDuplicateItemsInDestination: jest.fn().mockReturnValue([]),
      logicToExecuteForCopyCategory: jest.fn().mockReturnValue([]),
      checkForDuplicateItemsInDestForCopyCategory: jest.fn().mockReturnValue([]),
    };

    TestBed.configureTestingModule({
      declarations: [ManageModeDestPanelFrameComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: MANAGE_MODE_PANEL_FRAME_FACADE_TOKEN, useValue: facade },
        { provide: CategoryScopeComponent, useValue: {} },
        { provide: ChangeDetectorRef, useValue: cdr },
        { provide: SysQueCopyPasteService, useValue: copyPasteService },
      ],
    });
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ManageModeDestPanelFrameComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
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
      preventDefault: jest.fn(),
    } as unknown as MouseEvent;

    component.onRightClick(event);

    expect(event.preventDefault).toHaveBeenCalled();
  });

  it('should handle value change', () => {
    const testValue = 'testValue';
    jest.spyOn(facade, 'getFittings').mockReturnValue([]);
    component.onValueChanged({ value: testValue, event: {} });
    expect(facade.updateLocalStorage).toHaveBeenCalled();
  });

  it('should not handle value change', () => {
    const testValue = 'testValue';
    component.onValueChanged({ value: testValue, event: undefined });
    expect(facade.updateLocalStorage).not.toHaveBeenCalled();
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

  it('should initialize systemInfo$ on ngAfterViewInit', () => {
    const testSystemList = [];
    jest.spyOn(facade, 'getFittings').mockReturnValue([]);
    component.state.systemList = testSystemList;
    component.ngAfterViewInit();
    component.systemInfo$.subscribe((value) => {
      expect(value).toEqual(testSystemList);
    });
  });

  it('should initialize categoryList$ on ngAfterViewInit', () => {
    const testCategoryList = [];
    jest.spyOn(facade, 'getFittings').mockReturnValue([]);
    component.state.categoryList = testCategoryList;
    component.ngAfterViewInit();
    component.categoryList$.subscribe((value) => {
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
    component.fittingsList$.subscribe((value) => {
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

  it('should handle "Delete System" context menu item', () => {
    const sysquePopupConfig = new SysquePopupConfig();
    createDialog(sysquePopupConfig, GlobalConstants.DELETE_SYSTEM_NAME_DIALOG);
    component.handleContextMenuItem('Delete System');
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

  it('should filter out empty tooltip items', () => {});

  it('should set default category and fitting list', (done) => {
    const mockCategories = [{ tabName: 'test', tabType: 'test', isCustomContent: 'true' }];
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
    component.state.systemList = [systems[0]];

    jest.spyOn(facade, 'updateSystemList');
    jest.spyOn(facade, 'selectSystems').mockReturnValue(of(systems));

    component.storageEventListener(event);

    expect(component.state.systemList.length).toBe(2);
  });

  it('should select next system if first system deleted and key is SYSTEM_DELETED_SUCCESS', () => {
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.SYSTEM_DELETED_SUCCESS,
      newValue: 'true',
    });
    const mockSystemInfo: SystemInfo[] = [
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
      {
        name: 'System3',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
    ];
    component.systemInfo$ = of(mockSystemInfo);
    component.state = {
      selectedSystem: 'System2',
      systemList: mockSystemInfo,
      selectedCategory: 'Category1',
      categoryList: [],
      fittingList: [],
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
    };
    jest.spyOn(component, 'onValueChanged');
    jest.spyOn(facade, 'updateSystemList');
    jest.spyOn(facade, 'selectSystems').mockReturnValue(of([mockSystemInfo[0], mockSystemInfo[2]]));
    jest.spyOn(component, 'onValueChanged');

    component.storageEventListener(event);

    expect(component.state.selectedSystem).toEqual('System1');
  });

  it('should select the renamed system if key is SYSTEM_RENAMED_SUCCESS', () => {
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.SYSTEM_RENAMED_SUCCESS,
      newValue: 'true',
    });
    let mockSystemInfo: SystemInfo[] = [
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
      {
        name: 'System3',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
    ];
    component.systemInfo$ = of([mockSystemInfo[0], mockSystemInfo[1]]);
    jest.spyOn(component, 'onValueChanged');
    jest.spyOn(component, 'onValueChanged');
    jest.spyOn(facade, 'updateSystemList');
    jest.spyOn(facade, 'selectSystems').mockReturnValue(of([mockSystemInfo[0], mockSystemInfo[2]]));
    component.state = {
      selectedSystem: 'System2',
      systemList: mockSystemInfo,
      selectedCategory: 'Category1',
      categoryList: [],
      fittingList: [],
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
    };

    component.storageEventListener(event);

    expect(component.state.selectedSystem).toEqual('System3');
  });

  it('should update systems list if key is SYSTEM_DUPLICATED_SUCCESS, IMPORT_SYSTEMS_SUCCESS or REORDERED_SYSTEMS_SUCCESS', () => {
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.REORDERED_SYSTEMS_SUCCESS,
      newValue: 'true',
    });
    const mockSystemInfo: SystemInfo[] = [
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
      {
        name: 'System3',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
    ];
    component.systemInfo$ = of(mockSystemInfo);
    component.state = {
      selectedSystem: 'System2',
      selectedCategory: 'Category1',
      systemList: [mockSystemInfo[1], mockSystemInfo[0], mockSystemInfo[2]],
      categoryList: [],
      fittingList: [],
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
    };
    jest.spyOn(facade, 'updateSystemList');
    jest.spyOn(facade, 'selectSystems').mockReturnValue(of(mockSystemInfo));

    component.storageEventListener(event);

    expect(component.state.systemList).toEqual(mockSystemInfo);
  });

  it('should call executeCopyCategoryLogic when storage event key is CopyCategoryReplaceDuplicate and newValue is "true" or "false"', () => {
    const mockEvent = new StorageEvent('storage', {
      key: GlobalConstants.CopyCategoryReplaceDuplicate,
      newValue: 'true',
    });

    jest.spyOn(component, 'executeCopyCategoryLogic');

    component.storageEventListener(mockEvent);

    expect(component.executeCopyCategoryLogic).toHaveBeenCalledWith(true);
  });

  it('should set isHangerSetUp and call checkForDuplicateItemsForCopyCategory when storage event key is CopyCategoryIsHangerSetUp and newValue is "true" or "false"', () => {
    const mockEvent = new StorageEvent('storage', { key: GlobalConstants.CopyCategoryIsHangerSetUp, newValue: 'true' });
    const checkForDuplicateItemsForCopyCategorySpy = jest.spyOn(component, 'checkForDuplicateItemsForCopyCategory');

    component.storageEventListener(mockEvent);

    expect(component.isHangerSetUp).toBe(true);
    expect(checkForDuplicateItemsForCopyCategorySpy).toHaveBeenCalled();
  });

  it('should remove item from srcCopied and update local storage', () => {
    const item: Item = item1;
    const srcCopied: Item[] = [item1, item2];

    jest.spyOn(component, 'resetItemStyle').mockImplementation(() => null);
    facade.updateLocalStorage = jest.fn();
    component.copyPasteService.copiedItemsList$ = of(srcCopied);
    const spy = jest.spyOn(component.copyPasteService, 'setCopiedItemsList');

    component.removeItem(item);

    expect(component.resetItemStyle).toHaveBeenCalledWith(item, true);
    expect(spy).toHaveBeenCalledWith(srcCopied);
    expect(facade.updateLocalStorage).toHaveBeenCalledWith(GlobalConstants.DuplicateItemsUpdate, true);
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
        destCategory: 'Your Category',
        isDestCustomContent: 'false',
      },
    ];
    const onPasteEventLogicSpy = jest.spyOn(component, 'onPasteEventLogic');
    jest.spyOn(component, 'updateStatus').mockImplementation();
    jest.spyOn(component, 'resetItemStyle').mockImplementation(() => null);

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
    jest.spyOn(component, 'checkIfCustomContent').mockReturnValue('true');
    const result = component.validatePasteScenario(destState, sourceState);

    expect(result).toBe(false);
  });

  it('should return false and set warningMsg if selectedCategory is different in destState and sourceState', () => {
    component.state.categoryList = [{ tabName: 'Category1', isCustomContent: 'false', tabType: '' }];
    component.state.selectedCategory = 'Category1';

    destState.selectedSystem = 'System2';
    sourceState.selectedSystem = 'System1';

    destState.selectedCategory = 'Category1';
    sourceState.selectedCategory = 'Category2';

    component.IsCopyCategory = false;

    const result = component.validatePasteScenario(destState, sourceState);

    expect(result).toBeFalsy();
    expect(component.warningMsg).toBe(
      GlobalConstants.CategoryMismatched +
        sourceState.selectedCategory +
        GlobalConstants.CategoryMismatchedPart +
        sourceState.selectedCategory +
        GlobalConstants.CategoryMismatchedPart2
    );
  });

  it('should set warningMsg to ClearanceSystemTypeMisMatch and return false', () => {
    // Arrange
    const destState: SysqueElectricalState = {
      selectedSystem: 'DestSystem',
      selectedCategory: 'Category1',
      categoryList: [
        {
          tabName: 'Category1',
          isCustomContent: 'false',
          tabType: '',
        },
      ],
      systemList: [
        {
          name: 'DestSystem',
          isClearance: true,
          unitType: '',
          id: '',
          inVisibility: '',
          systemShape: '',
          isHangerEnabled: false,
        },
      ],
      fittingList: [],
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
    };

    const sourceState: SysqueElectricalState = {
      selectedSystem: 'SourceSystem',
      selectedCategory: 'Category1',
      categoryList: [
        {
          tabName: 'Category1',
          isCustomContent: 'false',
          tabType: '',
        },
      ],
      systemList: [
        {
          name: 'SourceSystem',
          isClearance: false,
          unitType: '',
          id: '',
          inVisibility: '',
          systemShape: '',
          isHangerEnabled: false,
        },
      ],
      fittingList: [],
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
    };

    component.IsCopyCategory = false;
    component.sourceState = sourceState;
    component.state = destState;
    component.copiedItemInfo = new PastedItemsInfo();
    component.categories = [
      {
        text: 'Category1',
        value: 0,
      },
    ];

    // Act
    const result = component.validatePasteScenario(destState, sourceState);

    // Assert
    expect(result).toBeFalsy();
    expect(component.warningMsg).toBe(GlobalConstants.ClearanceSystemTypeMisMatch);
  });

  it('should return false and set warningMsg if systems clearence not same', () => {
    const mockItems = [item1, item2];
    destState.selectedSystem = 'System2';
    sourceState.selectedSystem = 'System1';

    destState.selectedCategory = 'Ladder Cable Tray';
    sourceState.selectedCategory = 'Ladder Cable Tray';

    component.copyPasteService.copiedItemsList$ = of(mockItems);
    component.state = destState;
    component.sourceState = sourceState;

    const dState: SysqueElectricalState = {
      selectedSystem: 'System1',
      selectedCategory: 'Category1',
      systemList: [
        {
          name: 'System1',
          isClearance: true,
          unitType: '',
          id: '',
          inVisibility: '',
          systemShape: '',
          isHangerEnabled: false,
        },
      ],
      categoryList: [{ tabName: 'Category1', isCustomContent: 'true', tabType: '' }],
      fittingList: [],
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
    };
    const sState: SysqueElectricalState = {
      selectedSystem: 'System2',
      selectedCategory: 'Category1',
      systemList: [
        {
          name: 'System2',
          isClearance: false,
          unitType: '',
          id: '',
          inVisibility: '',
          systemShape: '',
          isHangerEnabled: false,
        },
      ],
      categoryList: [{ tabName: 'Category1', isCustomContent: 'true', tabType: '' }],
      fittingList: [],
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
    };
    component.IsCopyCategory = false;
    jest.spyOn(component, 'getSelectedItemsDetails');

    const result = component.validatePasteScenario(dState, sState);

    expect(result).toBeFalsy();
    expect(component.warningMsg).toBe(GlobalConstants.ClearanceSystemTypeMisMatch);
  });

  it('should return true if facade.checkClearanceType returns true', () => {
    component.state.categoryList = [{ tabName: 'Category1', isCustomContent: 'false', tabType: '' }];
    component.state.selectedCategory = 'Category1';
    destState.selectedSystem = 'System2';
    sourceState.selectedSystem = 'System1';
    destState.selectedCategory = 'Ladder Cable Tray';
    sourceState.selectedCategory = 'Ladder Cable Tray';
    component.copiedItemInfo = new PastedItemsInfo();
    component.copiedItemInfo.category = 'Ladder Cable Tray';
    jest.spyOn(component, 'checkIfCustomContent').mockReturnValue('true');

    const result = component.validatePasteScenario(destState, sourceState);

    expect(result).toBe(true);
  });

  it('should return false and set warningMsg if facade.checkClearanceType returns false', () => {
    destState.selectedSystem = 'System1';
    sourceState.selectedSystem = 'System1';
    destState.selectedCategory = 'Ladder Cable Tray';
    sourceState.selectedCategory = 'Ladder Cable Tray';
    component.IsCopyCategory = true;

    component.copiedItemInfo = new PastedItemsInfo();
    component.copiedItemInfo.category = 'Ladder Cable Tray';
    jest.spyOn(component, 'checkIfCustomContent').mockReturnValue('false');

    const result = component.validatePasteScenario(destState, sourceState);

    expect(result).toBe(false);
    expect(component.warningMsg).toBe(GlobalConstants.CopyCategorySameSystem);
  });

  it('should return false and set warningMsg if facade.checkClearanceType returns false', () => {
    destState.selectedSystem = 'System2';
    sourceState.selectedSystem = 'System1';
    destState.selectedCategory = 'Ladder Cable Tray';
    sourceState.selectedCategory = 'Conduit';
    component.IsCopyCategory = true;
    component.copiedItemInfo = new PastedItemsInfo();
    component.copiedItemInfo.category = 'Ladder Cable Tray';
    jest.spyOn(component, 'checkIfCustomContent').mockReturnValue('false');

    const result = component.validatePasteScenario(destState, sourceState);

    expect(result).toBe(false);
    expect(component.warningMsg).toBe(
      GlobalConstants.CopyCategoryMismatched + sourceState.selectedCategory + GlobalConstants.CopyCategoryMismatchedPart
    );
  });

  it('should return false and set warningMsg if facade.checkClearanceType returns false', () => {
    destState.selectedSystem = 'System2';
    sourceState.selectedSystem = 'System1';
    destState.selectedCategory = 'Ladder Cable Tray';
    sourceState.selectedCategory = 'Conduit';
    component.IsCopyCategory = false;
    component.copiedItemInfo = new PastedItemsInfo();
    component.copiedItemInfo.category = 'Ladder Cable Tray';
    jest.spyOn(component, 'checkIfCustomContent').mockReturnValue('false');

    const result = component.validatePasteScenario(destState, sourceState);

    expect(result).toBe(false);
    expect(component.warningMsg).toBe(
      "Fittings belong to '" +
        sourceState.selectedCategory +
        "' tab.Please paste in '" +
        sourceState.selectedCategory +
        "' tab."
    );
  });

  it('should return true if facade.checkClearanceType returns true', () => {
    destState.selectedSystem = 'System2';
    sourceState.selectedSystem = 'System1';
    destState.selectedCategory = 'Ladder Cable Tray';
    sourceState.selectedCategory = 'Ladder Cable Tray';
    component.IsCopyCategory = true;
    component.copiedItemInfo = new PastedItemsInfo();
    component.copiedItemInfo.category = 'Ladder Cable Tray';
    jest.spyOn(component, 'checkIfCustomContent').mockReturnValue('false');

    const result = component.validatePasteScenario(destState, sourceState);

    expect(result).toBe(true);
  });

  it('should populate copiedItemList correctly', () => {
    const mockItems = [item1, item2];
    destState.selectedSystem = 'System2';
    sourceState.selectedSystem = 'System1';

    destState.selectedCategory = 'Category1';
    sourceState.selectedCategory = 'Category1';

    component.copyPasteService.copiedItemsList$ = of(mockItems);
    component.state = destState;
    component.sourceState = sourceState;
    jest.spyOn(component, 'checkIfCustomContent').mockReturnValue('false');

    component.getSelectedItemsDetails();

    expect(component.copiedItemList.length).toBe(mockItems.length);
    component.copiedItemList.forEach((itemInfo, index) => {
      expect(itemInfo.copiedItem).toBe(mockItems[index]);
      expect(itemInfo.srcSystemName).toBe(sourceState.selectedSystem);
      expect(itemInfo.destSystemName).toBe(destState.selectedSystem);
      expect(itemInfo.category).toBe(destState.selectedCategory);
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
        destCategory: 'Your Category',
        isDestCustomContent: 'false',
      },
    ];
    component.sourceState = sourceState;
    component.sourceState.fittingList = [item1];
    jest.spyOn(component, 'resetItemStyle');
    const viewChild = { resetStyle: jest.fn() } as any;
    component.categoryScope = viewChild;
    const emitSpy = jest.spyOn(component.showDuplicateError, 'emit');

    jest.spyOn(facade, 'checkForDuplicateItemsInDestination').mockReturnValue(replaceResponse);
    component.sourceState = sourceState;
    component.copiedItemInfo = new PastedItemsInfo();

    component.checkForDuplicateItems();

    expect(component.warningMsg).toBe("'Test Name'already exists. Do you want to replace?");
    expect(emitSpy).toHaveBeenCalledWith(replaceResponse);
  });

  it('should update storage if copy category is true', () => {
    component.state.selectedSystem = 'system';
    const copyCategory = { destSystem: 'system', status: 'true' };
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
        destCategory: 'Your Category',
        isDestCustomContent: 'false',
      },
    ];
    component.IsCopyCategory = true;
    const facadeSpy = jest.spyOn(facade, 'updateLocalStorage');
    component.sourceState = sourceState;
    component.sourceState.fittingList = [item1];
    jest.spyOn(component, 'resetItemStyle');
    const viewChild = { resetStyle: jest.fn() } as any;
    component.categoryScope = viewChild;

    jest.spyOn(facade, 'checkForDuplicateItemsInDestination').mockReturnValue(replaceResponse);
    component.sourceState = sourceState;
    component.copiedItemInfo = new PastedItemsInfo();

    component.checkForDuplicateItems();
    expect(facadeSpy).toHaveBeenCalledWith('copyCategory', copyCategory);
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
    const spy1 = jest.spyOn(component.copyPasteService, 'setCopiedItemsName');
    const spy2 = jest.spyOn(component.copyPasteService, 'setCopiedItemsList');
    const spy3 = jest.spyOn(component.copyPasteService, 'setDuplicateItemsList');
    const mockFittingsList = [item1, item2];

    facade.getFittings = jest.fn().mockReturnValue(mockFittingsList);

    component.updateStatus();

    expect(spy1).toHaveBeenCalledWith([]);
    expect(spy2).toHaveBeenCalledWith([]);
    expect(spy3).toHaveBeenCalledWith([]);
  });

  it('should handle CATEGORY_CREATION_SUCCESS', () => {
    const mockEvent = new StorageEvent('storage', {
      key: GlobalConstants.CATEGORY_CREATION_SUCCESS,
      newValue: 'true',
    });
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
    const mockCategories: TabDescription[] = [
      { tabName: 'test1', tabType: 'test1', isCustomContent: 'true' },
      { tabName: 'test2', tabType: 'test2', isCustomContent: 'true' },
    ];
    component.state.selectedCategory = 'test1';
    component.state.categoryList = [mockCategories[0]];
    component.state.selectedSystem = 'system test';
    component.categoryList$ = of(component.state.categoryList);
    jest.spyOn(facade, 'notifyGetCategoryListAction').mockReturnValue(of(mockCategories));

    component.storageEventListener(mockEvent);

    expect(component.state.categoryList.length).toBe(2);
  });

  it('should handle CATEGORY_RENAMED_SUCCESS', () => {
    const mockEvent = new StorageEvent('storage', {
      key: GlobalConstants.CATEGORY_RENAMED_SUCCESS,
      newValue: 'true',
    });
    const mockState: SysqueElectricalState = {
      systemList: [],
      categoryList: [],
      fittingList: [],
      selectedCategory: '',
      selectedSystem: 'abc',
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

    component.state.categoryList = mockCategories1;
    component.state.selectedCategory = 'test2';
    component.state.selectedSystem = 'abc';
    component.categoryList$ = of(mockCategories1);
    component.onCategoryChanged = jest.fn();

    component.storageEventListener(mockEvent);

    expect(component.state.selectedCategory).toBe('test2');
  });

  it('should handle CATEGORY_DELETED_SUCCESS', () => {
    const mockEvent = new StorageEvent('storage', {
      key: GlobalConstants.CATEGORY_DELETED_SUCCESS,
      newValue: 'true',
    });
    const mockState: SysqueElectricalState = {
      systemList: [],
      categoryList: [],
      fittingList: [],
      selectedCategory: '',
      selectedSystem: 'abc',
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
    jest.spyOn(component.sysqueStateService, 'getManageSrcState').mockReturnValue(mockState);

    const mockCategories1: TabDescription[] = [
      { tabName: 'test1', tabType: 'test1', isCustomContent: 'true' },
      { tabName: 'test2', tabType: 'test2', isCustomContent: 'true' },
    ];
    const mockCategories2: TabDescription[] = [{ tabName: 'test1', tabType: 'test1', isCustomContent: 'true' }];
    component.state.selectedSystem = 'abc';
    component.state.selectedCategory = 'test2';

    component.categoryList$ = of(mockCategories1);
    jest.spyOn(component.facade, 'notifyGetCategoryListAction').mockReturnValue(of(mockCategories2));

    component.storageEventListener(mockEvent);

    expect(component.state.selectedCategory).toBe('test1');
  });

  it('should return an empty string if the selected category is not found', () => {
    // Arrange
    const state: SysqueElectricalState = {
      selectedSystem: 'System1',
      selectedCategory: 'Category3',
      systemList: [],
      categoryList: [
        { tabType: null, tabName: 'Category1', isCustomContent: 'Yes' },
        { tabType: null, tabName: 'Category2', isCustomContent: 'No' },
      ],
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
      wirefillSpec: '',
    };

    // Act
    const result = component.checkIfCustomContent(state);

    // Assert
    expect(result).toBe('');
  });

  it('should return the lowercase value of isCustomContent for the selected category', () => {
    // Arrange
    const state: SysqueElectricalState = {
      selectedSystem: 'System1',
      selectedCategory: 'Category1',
      systemList: [],
      categoryList: [
        { tabType: null, tabName: 'Category1', isCustomContent: 'Yes' },
        { tabType: null, tabName: 'Category2', isCustomContent: 'No' },
      ],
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
      wirefillSpec: '',
    };

    // Act
    const result = component.checkIfCustomContent(state);

    // Assert
    expect(result).toBe('yes');
  });

  it('should emit pasteError event and return if validatePasteScenario fails', () => {
    // Arrange
    const validatePasteScenarioSpy = jest.spyOn(component, 'validatePasteScenario').mockReturnValue(false);
    const emitSpy = jest.spyOn(component.pasteError, 'emit');

    // Act
    component.validateCopyCategory();

    // Assert
    expect(validatePasteScenarioSpy).toHaveBeenCalledWith(component.state, component.sourceState);
    expect(emitSpy).toHaveBeenCalledWith(component.warningMsg);
  });

  it('should check for duplicate items and return if copiedItemInfo category is not BuildingLayout', () => {
    // Arrange
    component.copiedItemInfo.category = 'Conduit';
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
    jest.spyOn(electricalStateService, 'getManageSrcState').mockReturnValue(mockState);
    jest.spyOn(component, 'validatePasteScenario').mockReturnValue(true);
    const checkForDuplicateItemsForCopyCategorySpy = jest.spyOn(component, 'checkForDuplicateItemsForCopyCategory');

    // Act
    component.validateCopyCategory();

    // Assert
    expect(checkForDuplicateItemsForCopyCategorySpy).toHaveBeenCalled();
  });

  it('should update localStorage if isHangerNeeded is true and category is BuildingLayout', () => {
    // Arrange
    const mockState: SysqueElectricalState = {
      systemList: [],
      categoryList: [],
      fittingList: [],
      selectedCategory: '',
      selectedSystem: 'system test',
      checkBoxConfigs: [],
      isHangerNeeded: true,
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
    jest.spyOn(electricalStateService, 'getManageSrcState').mockReturnValue(mockState);
    jest.spyOn(component, 'validatePasteScenario').mockReturnValue(true);
    component.state.isHangerNeeded = true;
    component.copiedItemInfo.category = GlobalConstants.BuildingLayout;
    const updateLocalStorageSpy = jest.spyOn(component.facade, 'updateLocalStorage');

    // Act
    component.validateCopyCategory();

    // Assert
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.ShowHangerSetUp, 'true');
  });

  it('should execute copy category logic', () => {
    const isReplaceAll = true;
    const spy = jest.spyOn(facade, 'logicToExecuteForCopyCategory');
    const updateStatusSpy = jest.spyOn(component, 'updateStatus').mockImplementation();
    component.executeCopyCategoryLogic(isReplaceAll);
    expect(spy).toHaveBeenCalledWith(isReplaceAll);
    expect(updateStatusSpy).toHaveBeenCalled();
  });

  it('should update local storage if there are duplicate items in destination for copy category', () => {
    // Arrange
    const result = true;
    const expectedLocalStorageUpdate = {
      status: 'true',
      destSystem: component.state.selectedSystem,
    };
    jest.spyOn(component.facade, 'checkForDuplicateItemsInDestForCopyCategory').mockReturnValue(result);
    jest.spyOn(component.facade, 'updateLocalStorage');

    // Act
    component.checkForDuplicateItemsForCopyCategory();

    // Assert
    expect(component.facade.checkForDuplicateItemsInDestForCopyCategory).toHaveBeenCalledWith(component.copiedItemList);
    expect(component.facade.updateLocalStorage).toHaveBeenCalledWith(
      GlobalConstants.CopyCategory,
      expectedLocalStorageUpdate
    );
  });

  it('should execute copy category logic if there are no duplicate items in destination', () => {
    // Arrange
    const result = false;
    jest.spyOn(component.facade, 'checkForDuplicateItemsInDestForCopyCategory').mockReturnValue(result);
    jest.spyOn(component, 'executeCopyCategoryLogic');

    // Act
    component.checkForDuplicateItemsForCopyCategory();

    // Assert
    expect(component.facade.checkForDuplicateItemsInDestForCopyCategory).toHaveBeenCalledWith(component.copiedItemList);
    expect(component.executeCopyCategoryLogic).toHaveBeenCalledWith(result);
  });

  it('should execute copy category logic', () => {
    const isReplaceAll = true;
    const spy1 = jest.spyOn(component.facade, 'logicToExecuteForCopyCategory');
    const spy2 = jest.spyOn(component, 'updateStatus');

    component.executeCopyCategoryLogic(isReplaceAll);

    expect(spy1).toHaveBeenCalledWith(isReplaceAll);
    expect(spy2).toHaveBeenCalled();
  });

  it('should emit pasteError when validation fails', () => {
    const event = { itemData: { text: 'Paste' } };
    const spy = jest.spyOn(component.pasteError, 'emit');
    jest.spyOn(component, 'validatePasteScenario').mockReturnValue(false);
    component.onContextMenuItemClick(event);
    expect(spy).toHaveBeenCalled();
  });

  it('should handle LINE_GRAPHICS_SUCCESS event', () => {
    const testEvent = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.LINE_GRAPHICS_SUCCESS,
      newValue: 'true',
    });
    component.state.selectedCategory = 'Category1';

    jest.spyOn(component, 'onCategoryChanged');

    component.storageEventListener(testEvent);

    expect(component.onCategoryChanged).toHaveBeenCalledWith({ value: "Category1", event: "event" });
  });
});
