/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { InitializeSystemInfo, sendPopupRoutingAction } from '../toolbelt.actions';
import { of } from 'rxjs';
import { selectCategories, selectFittings, selectSystemInfo } from '../tool-belt.selector';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { AddFittingPanelFrameFacade } from './add-fitting-panel-frame-facade';
import { SystemStateManager } from '../../../../../utils/src/lib/system-state-manager.service';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { BackendService } from '../../../../../utils/src/lib/sysque-backend/backend.service';
import { TooltipItem } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tooltip-item';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { GlobalConstants } from '../../constants/global-constants';
import { ImageDescriptionType } from '../../../../../../shared/ui/src/lib/enums/image-description-type';
import { PastedItemsInfo } from '../../models/pasted-items-info';

describe('AddFittingPanelFrameFacade', () => {
  let store: MockStore;
  let facade: AddFittingPanelFrameFacade;
  let localStorageService = <LocalStorageService>(<unknown>{
    updateDispatchLocalStorage: jest.fn(),
  });
  let stateManager: SystemStateManager;
  let backendService = <BackendService>(<unknown>{
    messageHandler: {
      sendRequest: jest.fn(),
    },
  });

  const item: Item = {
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
    systemName: '',
    isFromEdit: false,
    isFromDuplicate: false,
    electricalType: '',
    isClearence: false,
    partType: '',
    isWall: false,
    connectorCount: 0,
    serviceTypeColor: '',
    lineWeight: '',
    linePattern: '',
    length: '',
    serviceTypes: [],
    supportDiscipline: '',
    parameters: undefined,
    pushParameters: '',
    csvName: '',
    centerRadius: '',
    height: '',
    material: '',
    panelCircuitChecked: false,
    totalBendRun: '',
    addedWireLength: '',
    IsEquipment: false
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        AddFittingPanelFrameFacade,
        provideMockStore(),
        {
          provide: LocalStorageService,
          useValue: {
            updateStorage: jest.fn(),
            updateDispatchLocalStorage: jest.fn(),
            getStorage: jest.fn(),
          },
        },
        {
          provide: SystemStateManager,
          useValue: {
            saveChanges: jest.fn(),
            executePasteItemsAction: jest.fn(),
            checkIfClearanceTypeMatchForBothSystems: jest.fn(),
            getReplaceItemsUpdate: jest.fn(),
            getLocalStorageUpdateForCopiedItems: jest.fn(),
            checkForDuplicateItems: jest.fn(),
          },
        },
        { provide: BackendService, useValue: { messageHandler: { sendRequest: jest.fn() } } },
      ],
    });

    store = TestBed.inject(MockStore);
    facade = TestBed.inject(AddFittingPanelFrameFacade);
    localStorageService = TestBed.inject(LocalStorageService);
    stateManager = TestBed.inject(SystemStateManager);
    backendService = TestBed.inject(BackendService);
  });

  it('should send request to get category list when notifyGetCategoryListAction is called', (done) => {
    const systemName = 'testSystem';
    const categories: TabDescription[] = [];
    backendService.messageHandler.sendRequest = jest.fn().mockReturnValue(categories);

    facade.notifyGetCategoryListAction(systemName).subscribe((result) => {
      expect(backendService.messageHandler.sendRequest).toHaveBeenCalledWith('GetCategories', [systemName]);
      expect(result).toEqual(categories);
      done();
    });
  });

  it('should select categories when selectCategories is called', (done) => {
    const categories = [
      {
        /* your TabDescription here */
      },
    ];
    store.select = jest.fn().mockReturnValue(of(categories));

    facade.selectCategories().subscribe((result) => {
      expect(store.select).toHaveBeenCalledWith(selectCategories);
      expect(result).toEqual(categories);
      done();
    });
  });

  it('should update localStorage when updateLocalStorage is called', () => {
    const key = 'testKey';
    const value = 'testValue';

    facade.updateLocalStorage(key, value);

    expect(localStorageService.updateStorage).toHaveBeenCalledWith(key, value);
  });

  it('should dispatch sendPopupRoutingAction when sendPopupRoutingAction is called', () => {
    const route = 'testRoute';
    const width = 100;
    const height = 100;
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.sendPopupRoutingAction(route, width, height);

    expect(dispatchSpy).toHaveBeenCalledWith(sendPopupRoutingAction({ route, width, height }));
  });

  it('should select fittings when selectFitting is called', (done) => {
    const fittings = [{}];
    store.select = jest.fn().mockReturnValue(of(fittings));

    facade.selectFitting().subscribe((result) => {
      expect(store.select).toHaveBeenCalledWith(selectFittings);
      expect(result).toEqual(fittings);
      done();
    });
  });

  it('should get docked state', () => {
    const mockState: SysqueElectricalState = new SysqueElectricalState();
    stateManager.getDockedModeState = jest.fn().mockReturnValue(mockState);

    const result = facade.getDockedState();

    expect(stateManager.getDockedModeState).toHaveBeenCalled();
    expect(result).toEqual(mockState);
  });

  it('should get add fitting state', () => {
    const mockState: SysqueElectricalState = new SysqueElectricalState();
    stateManager.getAddFittingModeState = jest.fn().mockReturnValue(mockState);

    const result = facade.getAddFittingState();

    expect(stateManager.getAddFittingModeState).toHaveBeenCalled();
    expect(result).toEqual(mockState);
  });

  it('should notify get fittings list action', () => {
    const systemName = 'testSystem';
    const categoryName = 'testCategory';
    const mockItems: Item[] = [];
    backendService.messageHandler.sendRequest = jest.fn().mockReturnValue(mockItems);

    const result = facade.notifyGetFittingsListAction(systemName, categoryName);

    expect(backendService.messageHandler.sendRequest).toHaveBeenCalledWith('GetFittingsBySystemNameAndCategory', [
      systemName,
      categoryName,
    ]);
    expect(result).toEqual(mockItems);
  });

  it('should notify get category list action', (done) => {
    const systemName = 'testSystem';
    const mockCategories: TabDescription[] = [];
    backendService.messageHandler.sendRequest = jest.fn().mockReturnValue(mockCategories);

    facade.notifyGetCategoryListAction(systemName).subscribe((result) => {
      expect(backendService.messageHandler.sendRequest).toHaveBeenCalledWith('GetCategories', [systemName]);
      expect(result).toEqual(mockCategories);
      done();
    });
  });

  it('should select systems', (done) => {
    const mockState: SysqueElectricalState = new SysqueElectricalState();
    const mockSystemInfo: SystemInfo[] = [];
    mockState.systemList = mockSystemInfo;
    stateManager.getAddFittingModeState = jest.fn().mockReturnValue(mockState);

    facade.selectSystems().subscribe((result) => {
      expect(stateManager.getAddFittingModeState).toHaveBeenCalled();
      expect(result).toEqual(mockSystemInfo);
      done();
    });
  });

  it('should update system list', (done) => {
    const mockState: SysqueElectricalState = new SysqueElectricalState();
    const mockSystemInfo: SystemInfo[] = [];
    stateManager.getAddFittingModeState = jest.fn().mockReturnValue(mockState);
    stateManager.setAddFittingState = jest.fn();
    store.dispatch = jest.fn();
    store.select = jest.fn().mockReturnValue(of(mockSystemInfo));

    facade.updateSystemList();

    setTimeout(() => {
      expect(store.dispatch).toHaveBeenCalledWith(InitializeSystemInfo());
      expect(store.select).toHaveBeenCalledWith(selectSystemInfo);
      expect(stateManager.setAddFittingState).toHaveBeenCalledWith(mockState);
      done();
    });
  });

  it('should update system list', (done) => {
    const mockState: SysqueElectricalState = new SysqueElectricalState();
    const mockSystemInfo: SystemInfo[] = [];
    stateManager.getAddFittingModeState = jest.fn().mockReturnValue(mockState);
    stateManager.setAddFittingState = jest.fn();
    store.dispatch = jest.fn();
    store.select = jest.fn().mockReturnValue(of(mockSystemInfo));

    facade.updateSystemList();

    setTimeout(() => {
      expect(store.dispatch).toHaveBeenCalledWith(InitializeSystemInfo());
      expect(store.select).toHaveBeenCalledWith(selectSystemInfo);
      expect(stateManager.setAddFittingState).toHaveBeenCalledWith(mockState);
      done();
    });
  });

  it('should save changes when saveChanges is called', () => {
    const actionName = 'testAction';

    facade.saveChanges(actionName);

    expect(stateManager.saveChanges).toHaveBeenCalledWith(actionName);
  });

  it('should get tooltip item info', () => {
    const item: Item = {
      descriptionInstance: '',
      descriptionType: '',
      id: '',
      isDefault: false,
      displayPosition: 'Position',
      image: '',
      isDisabled: false,
      tooltipItems: [],
      name: '',
      fittingType: 'Fitting type',
      connectors: 'Connectors',
      shape: 'Shape',
      lengthTooltip: 'Length',
      manufacturer: 'Manufacturer',
      sizeRange: 'Size range',
      serviceType: 'Service type',
      serviceColor: 'Service color',
      bendRadius: 'Bend radius',
      leadLength: 'Lead length',
      angle: 'Angle',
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
      position: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      systemName: '',
      isFromEdit: false,
      isFromDuplicate: false,
      electricalType: '',
      isClearence: false,
      partType: '',
      isWall: false,
      connectorCount: 0,
      serviceTypeColor: '',
      lineWeight: '',
      linePattern: '',
      length: '',
      supportDiscipline: '',
      serviceTypes: [],
      parameters: undefined,
      pushParameters: '',
      csvName: '',
      centerRadius: '',
      height: '',
      material: '',
      panelCircuitChecked: false,
      totalBendRun: '',
      addedWireLength: '',
      IsEquipment: false
    };

    const result: TooltipItem[] = facade.getTooltipItemInfo(item, 'Conduit');

    expect(result.length).toBeGreaterThan(0);
  });

  it('should send request in backend service when getFittings is called', () => {
    const result: Item = {
      descriptionInstance: '',
      descriptionType: '',
      id: '',
      isDefault: false,
      defaultFor: '',
      displayPosition: '',
      position: '',
      image: '',
      isDisabled: false,
      tooltipItems: [],
      specId: '',
      name: '',
      fittingType: '',
      connectors: '',
      shape: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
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
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      systemName: '',
      isFromEdit: false,
      isFromDuplicate: false,
      electricalType: '',
      isClearence: false,
      partType: '',
      isWall: false,
      connectorCount: 0,
      serviceTypeColor: '',
      lineWeight: '',
      linePattern: '',
      length: '',
      supportDiscipline: '',
      serviceTypes: [],
      parameters: undefined,
      pushParameters: '',
      csvName: '',
      centerRadius: '',
      height: '',
      material: '',
      panelCircuitChecked: false,
      totalBendRun: '',
      addedWireLength: '',
      IsEquipment: false
    };
    const mockResult: Item[] = [result];
    const systemName: string = 'system';
    const categoryName: string = 'category';
    const spy = jest.spyOn(backendService.messageHandler, 'sendRequest').mockReturnValue(mockResult);

    const expectedResult: Item[] = facade.getFittings(systemName, categoryName);

    expect(spy).toHaveBeenCalledWith(GlobalConstants.GetFittingsBySystemNameAndCategory, [systemName, categoryName]);
    expect(expectedResult).toEqual(mockResult);
  });

  it('should execute paste fitting action', () => {
    const replaceFitting: PastedItemsInfo[] = [];
    backendService.messageHandler.sendRequest = jest.fn();

    facade.executePasteItemsAction(replaceFitting);

    expect(backendService.messageHandler.sendRequest).toHaveBeenCalledWith(
      GlobalConstants.LogicToExecuteForPasteItems,
      [replaceFitting]
    );
  });

  it('should check clearance type', () => {
    const srcSystem = 'sourceSystem';
    const destSystem = 'destinationSystem';

    const result = facade.checkIfClearanceTypeMatchForBothSystems(srcSystem, destSystem);

    expect(backendService.messageHandler.sendRequest).toHaveBeenCalledWith(
      GlobalConstants.CheckIfClearanceTypeMatchForBothSystems,
      [srcSystem, destSystem]
    );
    expect(result).toBeFalsy();
  });

  it('should check if fitting already exists in destination', () => {
    const pastedItemInfo: PastedItemsInfo[] = [
      {
        srcSystemName: 'sourceSystem',
        destSystemName: 'DestSystem',
        category: 'Sourcecategory',
        copiedItem: item,
        isDuplicate: false,
        isReplace: false,
        isReplaceAll: false,
        isCancel: false,
        destCategory: 'destCategory',
        isDestCustomContent: "false"
      },
    ];
    const fittingStatus: PastedItemsInfo[] = [];
    backendService.messageHandler.sendRequest = jest.fn().mockReturnValue(fittingStatus);

    const result = facade.checkForDuplicateItems(pastedItemInfo);

    expect(backendService.messageHandler.sendRequest).toHaveBeenCalledWith(GlobalConstants.CheckForDuplicateItems, [
      pastedItemInfo,
    ]);
    expect(result).toEqual(fittingStatus);
  });

  it('should return the replaceFittingUpdate from localStorage', () => {
    const replaceFittingUpdate: PastedItemsInfo[] = [];
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(replaceFittingUpdate);

    const result = facade.getReplaceItemsUpdate();

    expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.ReplaceItemsUpdate);
    expect(result).toEqual(replaceFittingUpdate);
  });

  it('should get the local storage update for copied fitting', () => {
    const expectedFittings: Item[] = [];
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(expectedFittings);

    const result = facade.getLocalStorageUpdateForCopiedItems();

    expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.SrcCopiedItems);
    expect(result).toEqual(expectedFittings);
  });
});
