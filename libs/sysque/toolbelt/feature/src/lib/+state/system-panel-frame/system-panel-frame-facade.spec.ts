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
  initializeProjectList,
  updateIsHangerNeeded,
  updateIsClearance,
  GetConfigurationLocation,
  InitializeSystemInfo,
} from '../toolbelt.actions';
import { firstValueFrom, from, Observable, of } from 'rxjs';
import {
  selectCategories,
  selectDockablePanelList,
  selectDockableProjectList,
  selectFittings,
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
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { DataInitializerService } from '../../../../../utils/src/lib/sysque-backend/data-initializer.service';

describe('SystemPanelFrameFacade', () => {
  let store: MockStore;
  let facade: SystemPanelFrameFacade;
  let localStorageService: LocalStorageService;
  let stateManager = <SystemStateManager>(<unknown>{
    updateState: jest.fn(),
    executePasteItemsAction: jest.fn(),
    getReplaceItemsUpdate: jest.fn(),
    getLocalStorageUpdateForCopiedItems: jest.fn(),
    checkForDuplicateItems: jest.fn(),
    getAddFittingModeState: jest.fn(),
    getDockedModeState: jest.fn(),
  });
  let backendServiceMock = <BackendService>(<unknown>{
    downloadUnreferencedFamilies: jest.fn().mockReturnValue(true),
    checkIfUnreferencedFamilies: jest.fn().mockReturnValue(DownloadFamiliesReturnCodes.Download),
    messageHandler: {
      sendRequestAsync: jest.fn(),
    },
  });

  let dataInitializerService = <DataInitializerService>(<unknown>{
    initializeWireList: jest.fn(),
    checkPanelSystem: jest.fn().mockResolvedValue(true),
    getCircuitList: jest.fn().mockResolvedValue([]),
  });

  const item: Item = {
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
    distFromCoupling: '',
    distFromBeam: '',
    diameter: '',
    depth: '',
    width: '',
    errorHangerRodLength: '',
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
    height: ''
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SystemPanelFrameFacade,
        provideMockStore(),
        { provide: LocalStorageService, useValue: { updateDispatchLocalStorage: jest.fn(), getStorage: jest.fn() } },
        { provide: SystemStateManager, useValue: stateManager },
        { provide: BackendService, useValue: backendServiceMock },
        { provide: DataInitializerService, useValue: dataInitializerService },
      ],
    });

    store = TestBed.inject(MockStore);
    facade = TestBed.inject(SystemPanelFrameFacade);
    localStorageService = TestBed.inject(LocalStorageService);
    jest.spyOn(facade, 'getTooltipItemInfo');
    jest.spyOn(facade, 'applyPanelDataLogic');
  });

  it('should return the add fitting mode state', () => {
    const spy = jest.spyOn(stateManager, 'getAddFittingModeState');

    facade.getAddFittingState();

    expect(spy).toHaveBeenCalled();
  });

  it('should return the docked mode state', () => {
    const spy = jest.spyOn(stateManager, 'getDockedModeState');

    facade.getDockedState();

    expect(spy).toHaveBeenCalled();
  });

  it('should dispatch InitializeSystemInfo action', () => {
    const spy = jest.spyOn(store, 'dispatch');
    facade.updateSystemList();

    expect(spy).toHaveBeenCalledWith(InitializeSystemInfo());
  });

  it('should call backendService.messageHandler.sendRequestAsync with "GetSystems" and return an observable of SystemInfo[]', () => {
    const systems: SystemInfo[] = [
      { id: 1, name: 'System1' },
      { id: 2, name: 'System2' },
    ] as unknown as SystemInfo[];
    const spy = jest.spyOn(backendServiceMock.messageHandler, 'sendRequestAsync').mockResolvedValue(systems);

    facade.getSystems();

    expect(spy).toHaveBeenCalledWith('GetSystems');
  });

  it('should call localStorageService.getStorage with the correct key and return the value', () => {
    const key = 'testKey';
    const value = 'testValue';
    const spy = jest.spyOn(localStorageService, 'getStorage').mockReturnValue(value);

    const result = facade.getLocalStorage(key);

    expect(spy).toHaveBeenCalledWith(key);
    expect(result).toBe(value);
  });

  it('should dispatch getFittingsListAction when notifyGetFittingsListAction is called', () => {
    const system = 'testSystem';
    const value = 'testValue';
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.notifyGetFittingsListAction(system, value, false);

    expect(dispatchSpy).toHaveBeenCalledWith(getFittingsListAction({ systemName: system, category: value, isSysQueConnect: false }));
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
      serviceTypeColor: 'Service color',
      bendRadius: 'Bend radius',
      leadLength: 'Lead length',
      angle: 'Angle',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCoupling: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorHangerRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      itemType: '',
      isEditViewSettings: false,
      isHanger: '',
      isSysQueConnectOn: false,
      offsetType: '',
      bendType: '',
      specId: '',
      defaultFor: '',
      position: '5',
      isDisabled: false,
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: '',
      height: ''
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

  it('should dispatch getConfigurationLocation action', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    facade.getConfigurationLocation();
    expect(dispatchSpy).toHaveBeenCalledWith(GetConfigurationLocation());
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

  it('should call backendService.downloadUnreferencedFamilies and return the result', (done) => {
    const system: string = 'testSystem';
    const spy = jest.spyOn(backendServiceMock, 'downloadUnreferencedFamilies').mockReturnValue(of(true));

    facade.downloadUnreferencedFamilies(system).subscribe((result) => {
      expect(spy).toHaveBeenCalled();
      expect(result).toBe(true);
      done();
    });
  });

  it('should call backendService.checkIfUnreferencedFamilies and return the result', (done) => {
    const system: string = 'testSystem';
    const spy = jest
      .spyOn(backendServiceMock, 'checkIfUnreferencedFamilies')
      .mockReturnValue(Promise.resolve(DownloadFamiliesReturnCodes.Download));

    from(facade.checkIfUnreferencedFamilies(system)).subscribe((result) => {
      expect(spy).toHaveBeenCalled();
      expect(result).toBe(DownloadFamiliesReturnCodes.Download);
      done();
    });
  });

  it('should send request in backend service when getFittings is called', (done) => {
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
      serviceTypeColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCoupling: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorHangerRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      itemType: '',
      isEditViewSettings: false,
      isHanger: '',
      isSysQueConnectOn: false,
      offsetType: '',
      bendType: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: '',
      height: ''
    };
    const mockResult: Item[] = [result];
    const systemName: string = 'system';
    const categoryName: string = 'category';
    const spy = jest
      .spyOn(backendServiceMock.messageHandler, 'sendRequestAsync')
      .mockReturnValue(Promise.resolve(mockResult));

    const expectedResult: Observable<Item[]> = facade.getFittings(systemName, categoryName,);

    expect(spy).toHaveBeenCalledWith(GlobalConstants.GetFittingsBySystemNameAndCategory, [systemName, categoryName, false]);

    expectedResult.subscribe((actualResult) => {
      expect(actualResult).toEqual(mockResult);
      done();
    });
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
    const sendRequestSpy = jest.spyOn(backendServiceMock.messageHandler, 'sendRequestAsync');

    facade.applyPanelDataLogic(panelData, false);

    expect(sendRequestSpy).toHaveBeenCalledWith(GlobalConstants.ApplyPanelDataLogic, [panelData, false]);
    expect(applyPanelDataLogicSpy).toHaveBeenCalledWith(panelData, false);
  });

  it('should execute paste fitting action', () => {
    const replaceFitting: PastedItemsInfo[] = [];
    backendServiceMock.messageHandler.sendRequestAsync = jest.fn();

    facade.executePasteItemsAction(replaceFitting);

    expect(backendServiceMock.messageHandler.sendRequestAsync).toHaveBeenCalledWith(
      GlobalConstants.LogicToExecuteForPasteItems,
      [replaceFitting]
    );
  });

  it('should check if fitting already exists in destination', (done) => {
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
        destCategory: '',
        isDestCustomContent: '',
      },
    ];
    const fittingStatus: PastedItemsInfo[] = [];
    backendServiceMock.messageHandler.sendRequestAsync = jest.fn().mockResolvedValue(fittingStatus);

    const resultObservable = facade.checkForDuplicateItems(pastedItemInfo);

    resultObservable.subscribe((result) => {
      expect(backendServiceMock.messageHandler.sendRequestAsync).toHaveBeenCalledWith(
        GlobalConstants.CheckForDuplicateItems,
        [pastedItemInfo]
      );
      expect(result).toEqual(fittingStatus);
      done();
    });
  });

  it('should return a promise of string array when getWireFillList is called', async () => {
    const projectName = 'testProject';
    const categoryName = 'testCategory';
    const expectedWireFillList: string[] = ['Wire1', 'Wire2'];

    jest.spyOn(dataInitializerService, 'initializeWireList').mockReturnValue(Promise.resolve(expectedWireFillList));

    const wireFillList = await facade.getWireFillList(projectName, categoryName);

    expect(dataInitializerService.initializeWireList).toHaveBeenCalledWith(projectName, categoryName);
    expect(wireFillList).toEqual(expectedWireFillList);
  });

  it('should call dataInitializerService.checkPanelSystem with the correct systemName', () => {
    const systemName = 'testSystem';
    const spy = jest.spyOn(dataInitializerService, 'checkPanelSystem').mockReturnValue(Promise.resolve(true));

    facade.getPanelType(systemName);

    expect(spy).toHaveBeenCalledWith(systemName);
  });

  it('should return the result from dataInitializerService.checkPanelSystem', (done) => {
    const systemName = 'testSystem';
    const expectedResult = true;
    jest.spyOn(dataInitializerService, 'checkPanelSystem').mockReturnValue(Promise.resolve(expectedResult));

    facade.getPanelType(systemName).then((result) => {
      expect(result).toBe(expectedResult);
      done();
    });
  });

  it('should return the circuit list for the given project and panel', (done) => {
    const projectName = 'testProject';
    const panelName = 'testPanel';
    const circuitList = ['Circuit1', 'Circuit2'];
    const spy = jest.spyOn(dataInitializerService, 'getCircuitList').mockResolvedValue(circuitList);

    facade.getCircuitList(projectName, panelName).then((result) => {
      expect(spy).toHaveBeenCalledWith(projectName, panelName);
      expect(result).toEqual(circuitList);
      done();
    });
  });

  it('should select systems when selectSystems is called', (done) => {
    const systems: SystemInfo[] = [
      { id: 1, name: 'System1' },
      { id: 2, name: 'System2' },
    ] as unknown as SystemInfo[];
    store.select = jest.fn().mockReturnValue(of(systems));

    facade.selectSystems().subscribe((result) => {
      expect(store.select).toHaveBeenCalled();
      expect(result).toEqual(systems);
      done();
    });
  });

  it('should call localStorageService.getStorage with the correct key and return the value for current window', () => {
    const expectedValue = true;
    const spy = jest.spyOn(localStorageService, 'getStorage').mockReturnValue(expectedValue);

    const result = facade.checkIfCurrentWindowIsDockable();

    expect(spy).toHaveBeenCalledWith(GlobalConstants.DockableKey);
    expect(result).toBe(expectedValue);
  });

  it('should return false if localStorageService.getStorage returns false for current window', () => {
    const expectedValue = false;
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(expectedValue);

    const result = facade.checkIfCurrentWindowIsDockable();

    expect(result).toBe(expectedValue);
  });

  it('should call backendService.messageHandler.sendRequestAsync with "IsTooltipOn" and return tooltip flag', async () => {
    // Arrange
    const spy = jest.spyOn(backendServiceMock.messageHandler, 'sendRequestAsync').mockReturnValue(Promise.resolve(true));

    // Act
    const result =- await firstValueFrom(facade.isTooltipOn());

    // Assert
    expect(spy).toHaveBeenCalledWith(GlobalConstants.IsTooltipOn);
    expect(result).toBeTruthy();
  });
});
