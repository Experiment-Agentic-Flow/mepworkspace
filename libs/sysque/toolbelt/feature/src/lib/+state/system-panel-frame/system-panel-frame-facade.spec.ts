/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { SystemPanelFrameFacade } from './system-panel-frame-facade';
import {
  getFittingsListAction,
  getCategoryListAction,
  sendPopupRoutingAction,
  initializeWireFillList,
  initializeProjectList,
  InitializePanelList,
  checkPanelSystem,
  getDockableCircuitList,
  GetHangerAndClearanceValues,
  updateIsHangerNeeded,
  updateIsClearance,
  GetConfigurationLocation,
} from '../toolbelt.actions';
import { of } from 'rxjs';
import {
  selectCategories,
  selectDockableCircuitList,
  selectDockablePanelList,
  selectDockableProjectList,
  selectDockableWireSpecList,
  selectFittings,
  selectSystemType,
  selectDockableVariables,
  selectHangerNeeded,
  selectIsClearance,
} from '../tool-belt.selector';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { SystemStateManager } from '../../../../../utils/src/lib/system-state-manager.service';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { BackendService } from '../../../../../utils/src/lib/sysque-backend/backend.service';
import { DownloadFamiliesReturnCodes } from '../../models/download-families-return-codes';
import { PanelDetails } from '../../models/panel-detail';
import { GlobalConstants } from '../../constants/global-constants';
import { SelectedPanelDataItem } from '../../models/selected-panel-data-item';
import { CircuitList } from '../../models/paneldata-info';
import { ImageDescriptionType } from '../../../../../../shared/ui/src/lib/enums/image-description-type';
import { PastedItemsInfo } from '../../models/pasted-items-info';

describe('SystemPanelFrameFacade', () => {
  let store: MockStore;
  let facade: SystemPanelFrameFacade;
  let localStorageService: LocalStorageService;
  let backendServiceMock = <BackendService>(<unknown>{
    downloadUnreferencedFamilies: jest.fn().mockReturnValue(true),
    checkIfUnreferencedFamilies: jest.fn().mockReturnValue(DownloadFamiliesReturnCodes.Download),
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
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SystemPanelFrameFacade,
        provideMockStore(),
        { provide: LocalStorageService, useValue: { updateDispatchLocalStorage: jest.fn(), getStorage: jest.fn() } },
        {
          provide: SystemStateManager,
          useValue: {
            updateState: jest.fn(),
            executePasteItemsAction: jest.fn(),
            checkIfClearanceTypeMatchForBothSystems: jest.fn(),
            getReplaceItemsUpdate: jest.fn(),
            getLocalStorageUpdateForCopiedItems: jest.fn(),
            checkForDuplicateItems: jest.fn(),
          },
        },
        { provide: BackendService, useValue: backendServiceMock },
      ],
    });

    store = TestBed.inject(MockStore);
    facade = TestBed.inject(SystemPanelFrameFacade);
    localStorageService = TestBed.inject(LocalStorageService);
    jest.spyOn(facade, 'getTooltipItemInfo');
    jest.spyOn(facade, 'applyPanelDataLogic');
  });

  it('should dispatch getFittingsListAction when notifyGetFittingsListAction is called', () => {
    const system = 'testSystem';
    const value = 'testValue';
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.notifyGetFittingsListAction(system, value);

    expect(dispatchSpy).toHaveBeenCalledWith(getFittingsListAction({ systemName: system, category: value }));
  });

  it('should dispatch getFittingsListAction when notifyGetFittingsListAction is called', () => {
    const system = 'testSystem';
    const value = 'testValue';
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.notifyGetFittingsListAction(system, value);

    expect(dispatchSpy).toHaveBeenCalledWith(getFittingsListAction({ systemName: system, category: value }));
  });

  it('should dispatch getCategoryListAction when notifyGetCategoryListAction is called', () => {
    const systemName = 'testSystem';
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.notifyGetCategoryListAction(systemName);

    expect(dispatchSpy).toHaveBeenCalledWith(getCategoryListAction({ systemName }));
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

    expect(localStorageService.updateDispatchLocalStorage).toHaveBeenCalledWith(key, value);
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
    const fittings = [
      {
        /* your Item here */
      },
    ];
    store.select = jest.fn().mockReturnValue(of(fittings));

    facade.selectFitting().subscribe((result) => {
      expect(store.select).toHaveBeenCalledWith(selectFittings);
      expect(result).toEqual(fittings);
      done();
    });
  });

  it('should get tooltip item info', () => {
    const item: Item = {
      descriptionInstance: '',
      descriptionType: '',
      id: '',
      isDefault: false,
      displayPosition: 'Position',
      image: '',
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
      position: '5',
      isDisabled: false,
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
    };

    const result = facade.getTooltipItemInfo(item, 'Conduit');

    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ header: 'Fitting Type', value: item.fittingType, valueAsArray: [] }),
        expect.objectContaining({ header: 'Connectors', value: item.connectors, valueAsArray: [] }),
        expect.objectContaining({ header: 'Angle', value: item.angle, valueAsArray: [] }),
        expect.objectContaining({ header: 'Position', value: item.position, valueAsArray: [] }),
        expect.objectContaining({ header: 'Shape', value: item.shape, valueAsArray: [] }),
        expect.objectContaining({ header: 'Manufacturer', value: item.manufacturer, valueAsArray: [] }),
        expect.objectContaining({ header: 'Sizes', value: item.sizeRange, valueAsArray: [item.sizeRange] }),
      ])
    );
  });

  it('should dispatch initializeWireFillList action', () => {
    const projectName = 'test project';
    const categoryName = 'test category';
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.getWireFillList(projectName, categoryName);

    expect(dispatchSpy).toHaveBeenCalledWith(initializeWireFillList({ projectName, categoryName }));
  });

  it('should dispatch getConfigurationLocation action', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    facade.getConfigurationLocation();
    expect(dispatchSpy).toHaveBeenCalledWith(GetConfigurationLocation());
  });

  it('should select wire fill list when selectWireFillList is called', (done) => {
    const wireFillList = ['wire1', 'wire2'];
    store.select = jest.fn().mockReturnValue(of(wireFillList));

    facade.selectWireFillList().subscribe((result) => {
      expect(store.select).toHaveBeenCalledWith(selectDockableWireSpecList);
      expect(result).toEqual(wireFillList);
      done();
    });
  });

  it('should select project list when selectProjectList is called', (done) => {
    const projectList = ['project1', 'project2'];
    store.select = jest.fn().mockReturnValue(of(projectList));

    facade.selectProjectList().subscribe((result) => {
      expect(store.select).toHaveBeenCalledWith(selectDockableProjectList);
      expect(result).toEqual(projectList);
      done();
    });
  });

  it('should dispatch initializeProjectList action when getProjectList is called', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.getProjectList();

    expect(dispatchSpy).toHaveBeenCalledWith(initializeProjectList());
  });

  it('should select dockable panel list when selectDockablePanelList is called', (done) => {
    const panelList: PanelDetails[] = [{ PanelName: 'Panel1', ProjectName: 'Project1' }];
    store.select = jest.fn().mockReturnValue(of(panelList));

    facade.selectDockablePanelList().subscribe((result) => {
      expect(store.select).toHaveBeenCalledWith(selectDockablePanelList);
      expect(result).toEqual(panelList);
      done();
    });
  });

  it('should dispatch InitializePanelList action when notifyGetDockablePanelListAction is called', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.notifyGetDockablePanelListAction();

    expect(dispatchSpy).toHaveBeenCalledWith(InitializePanelList());
  });

  it('should dispatch checkPanelSystem action when checkPanelType is called', () => {
    const systemName = 'testSystem';
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.checkPanelType(systemName);

    expect(dispatchSpy).toHaveBeenCalledWith(checkPanelSystem({ systemName }));
  });

  it('should select panel type when selectPanelType is called', (done) => {
    const panelType = { value: true };
    store.select = jest.fn().mockReturnValue(of(panelType));

    facade.selectPanelType().subscribe((result) => {
      expect(store.select).toHaveBeenCalledWith(selectSystemType);
      expect(result).toEqual(panelType);
      done();
    });
  });

  it('should dispatch getDockableCircuitList action when getcircuitList is called', () => {
    const projectName = 'testProject';
    const panelName = 'testPanel';
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.getCircuitList(projectName, panelName);

    expect(dispatchSpy).toHaveBeenCalledWith(getDockableCircuitList({ projectName, panelName }));
  });

  it('should select circuit list when selectCircuitList is called', (done) => {
    const circuitList = ['circuit1', 'circuit2'];
    store.select = jest.fn().mockReturnValue(of(circuitList));

    facade.selectCircuitList().subscribe((result) => {
      expect(store.select).toHaveBeenCalledWith(selectDockableCircuitList);
      expect(result).toEqual(circuitList);
      done();
    });
  });

  it('should dispatch GetHangerAndClearanceValues action when getDockableVars is called', () => {
    const systemName = 'testSystem';
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.getHangerAndClearanceValues(systemName);

    expect(dispatchSpy).toHaveBeenCalledWith(GetHangerAndClearanceValues({ systemName }));
  });

  it('should select dockable variables when selectDockableVars is called', (done) => {
    const dockableVars = [true, false];
    store.select = jest.fn().mockReturnValue(of(dockableVars));

    facade.selectHangerAndClearanceValues().subscribe((result) => {
      expect(store.select).toHaveBeenCalledWith(selectDockableVariables);
      expect(result).toEqual(dockableVars);
      done();
    });
  });

  it('should dispatch updateIsHangerNeeded action when updateHangerNeeded is called', () => {
    const systemName = 'testSystem';
    const isChecked = true;
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.updateHangerNeeded(systemName, isChecked);

    expect(dispatchSpy).toHaveBeenCalledWith(updateIsHangerNeeded({ systemName, isChecked }));
  });

  it('should select hanger needed when selectHangerNeeded is called', (done) => {
    const hangerNeeded = true;
    store.select = jest.fn().mockReturnValue(of(hangerNeeded));

    facade.selectHangerNeeded().subscribe((result) => {
      expect(store.select).toHaveBeenCalledWith(selectHangerNeeded);
      expect(result).toEqual(hangerNeeded);
      done();
    });
  });

  it('should dispatch updateIsClearance action when updateClearance is called', () => {
    const systemName = 'testSystem';
    const isChecked = true;
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.updateClearance(systemName, isChecked);

    expect(dispatchSpy).toHaveBeenCalledWith(updateIsClearance({ systemName, isChecked }));
  });

  it('should select clearance when selectClearance is called', (done) => {
    const clearance = true;
    store.select = jest.fn().mockReturnValue(of(clearance));

    facade.selectClearance().subscribe((result) => {
      expect(store.select).toHaveBeenCalledWith(selectIsClearance);
      expect(result).toEqual(clearance);
      done();
    });
  });

  it('should call backendService.downloadUnreferencedFamilies and return the result', () => {
    const system: string = 'testSystem';
    const spy = jest.spyOn(facade, 'downloadUnreferencedFamilies').mockReturnValue(true);

    const result = facade.downloadUnreferencedFamilies(system);

    expect(spy).toHaveBeenCalled();
    expect(result).toBe(true);
  });

  it('should call backendService.checkIfUnreferencedFamilies and return the result', () => {
    const system: string = 'testSystem';
    const spy = jest.spyOn(facade, 'checkIfUnreferencedFamilies').mockReturnValue(DownloadFamiliesReturnCodes.Download);

    const result = facade.checkIfUnreferencedFamilies(system);

    expect(spy).toHaveBeenCalled();
    expect(result).toBe(DownloadFamiliesReturnCodes.Download);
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
    };
    const mockResult: Item[] = [result];
    const systemName: string = 'system';
    const categoryName: string = 'category';
    const spy = jest.spyOn(backendServiceMock.messageHandler, 'sendRequest').mockReturnValue(mockResult);

    const expectedResult: Item[] = facade.getFittings(systemName, categoryName);

    expect(spy).toHaveBeenCalledWith(GlobalConstants.GetFittingsBySystemNameAndCategory, [systemName, categoryName]);
    expect(expectedResult).toEqual(mockResult);
  });

  it('should send request to apply panel data', () => {
    const applyPanelDataLogicSpy = jest.spyOn(facade, 'applyPanelDataLogic');
    const panelData: SelectedPanelDataItem = {
      selectedProjectName: 'project',
      selectedPanelName: 'panel',
      selectedCircuitLists: [new CircuitList()],
      selectedSystemName: 'system',
      selectedCategory: '',
      selectedWireFillSpec: '',
    };
    const sendRequestSpy = jest.spyOn(backendServiceMock.messageHandler, 'sendRequest');

    facade.applyPanelDataLogic(panelData, false);

    expect(sendRequestSpy).toHaveBeenCalledWith(GlobalConstants.ApplyPanelDataLogic, [panelData, false]);
    expect(applyPanelDataLogicSpy).toHaveBeenCalledWith(panelData, false);
  });

  it('should execute paste fitting action', () => {
    const replaceFitting: PastedItemsInfo[] = [];
    backendServiceMock.messageHandler.sendRequest = jest.fn();

    facade.executePasteItemsAction(replaceFitting);

    expect(backendServiceMock.messageHandler.sendRequest).toHaveBeenCalledWith(
      GlobalConstants.LogicToExecuteForPasteItems,
      [replaceFitting]
    );
  });

  it('should check clearance type', () => {
    const srcSystem = 'sourceSystem';
    const destSystem = 'destinationSystem';

    const result = facade.checkIfClearanceTypeMatchForBothSystems(srcSystem, destSystem);

    expect(backendServiceMock.messageHandler.sendRequest).toHaveBeenCalledWith(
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
      },
    ];
    const fittingStatus: PastedItemsInfo[] = [];
    backendServiceMock.messageHandler.sendRequest = jest.fn().mockReturnValue(fittingStatus);

    const result = facade.checkForDuplicateItems(pastedItemInfo);

    expect(backendServiceMock.messageHandler.sendRequest).toHaveBeenCalledWith(GlobalConstants.CheckForDuplicateItems, [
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
