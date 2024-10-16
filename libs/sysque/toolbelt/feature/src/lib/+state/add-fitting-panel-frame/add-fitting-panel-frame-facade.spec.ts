/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { InitializeSystemInfo, sendPopupRoutingAction } from '../toolbelt.actions';
import { Observable, of } from 'rxjs';
import { selectFittings, selectSystemInfo } from '../tool-belt.selector';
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
import { DataInitializerService } from '../../../../../utils/src/lib/sysque-backend/data-initializer.service';

describe('AddFittingPanelFrameFacade', () => {
  let store: MockStore;
  let facade: AddFittingPanelFrameFacade;
  let localStorageService = <LocalStorageService>(<unknown>{
    updateDispatchLocalStorage: jest.fn(),
  });
  let stateManager: SystemStateManager;
  let backendService = <BackendService>(<unknown>{
    messageHandler: {
      sendRequestAsync: jest.fn(),
    },
  });
  let dataService = <DataInitializerService>(<unknown>{
    InitializeSystemInfo: jest.fn().mockReturnValue(of([])),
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
            getReplaceItemsUpdate: jest.fn(),
            getLocalStorageUpdateForCopiedItems: jest.fn(),
            checkForDuplicateItems: jest.fn(),
            resetFittingMode: jest.fn(),
            resetManageMode: jest.fn(),
            getDockedModeState: jest.fn()
          },
        },
        { provide: BackendService, useValue: { messageHandler: { sendRequestAsync: jest.fn() } } },
        { provide: DataInitializerService, useValue: dataService }
      ],
    });

    store = TestBed.inject(MockStore);
    facade = TestBed.inject(AddFittingPanelFrameFacade);
    localStorageService = TestBed.inject(LocalStorageService);
    stateManager = TestBed.inject(SystemStateManager);
    backendService = TestBed.inject(BackendService);
    dataService = TestBed.inject(DataInitializerService);
  });

  it('should send request to get category list when notifyGetCategoryListAction is called', (done) => {
    const systemName = 'testSystem';
    const categories: TabDescription[] = [];
    backendService.messageHandler.sendRequestAsync = jest.fn().mockResolvedValue(categories);
    facade.notifyGetCategoryListAction(systemName).subscribe((result) => {
      expect(backendService.messageHandler.sendRequestAsync).toHaveBeenCalledWith('GetCategories', [systemName]);
      expect(result).toEqual(categories);
      done();
    });
  });

  it('should not send request to get category list when system name is empty', () => {
    const systemName = '';
    backendService.messageHandler.sendRequestAsync = jest.fn();
    facade.notifyGetCategoryListAction(systemName);
    expect(backendService.messageHandler.sendRequestAsync).not.toHaveBeenCalled();
  });

  it('should update localStorage when updateLocalStorage is called', () => {
    const key = 'testKey';
    const value = 'testValue';

    facade.updateLocalStorage(key, value);

    expect(localStorageService.updateStorage).toHaveBeenCalledWith(key, value);
  });

  it('should call resetFittingMode on stateManager when resetFittingModeState is called', () => {
    facade.resetFittingModeState();
    expect(stateManager.resetFittingMode).toHaveBeenCalled();
  });

  it('should call resetManageMode on stateManager when resetManageState is called', () => {
    facade.resetManageState();
    expect(stateManager.resetManageMode).toHaveBeenCalled();
  });

  it('should call getDockedModeState on stateManager when resetDockedState is called', () => {
    facade.resetDockedState();
    expect(stateManager.getDockedModeState).toHaveBeenCalled();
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

  it('should notify get fittings list action', (done) => {
    const systemName = 'testSystem';
    const categoryName = 'testCategory';
    const mockItems: Item[] = [];
    backendService.messageHandler.sendRequestAsync = jest.fn().mockResolvedValue(mockItems);
    const resultObservable = facade.notifyGetFittingsListAction(systemName, categoryName);
    resultObservable.subscribe((result) => {
      expect(backendService.messageHandler.sendRequestAsync).toHaveBeenCalledWith(
        'GetFittingsBySystemNameAndCategory',
        [systemName, categoryName, false]
      );
      expect(result).toEqual(mockItems);
      done();
    });
  });

  it('should notify get category list action', (done) => {
    const systemName = 'testSystem';
    const mockCategories: TabDescription[] = [];
    backendService.messageHandler.sendRequestAsync = jest.fn().mockResolvedValue(mockCategories);
    facade.notifyGetCategoryListAction(systemName).subscribe((result) => {
      expect(backendService.messageHandler.sendRequestAsync).toHaveBeenCalledWith('GetCategories', [systemName]);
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
      position: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: '',
      height: ''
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
    backendService.messageHandler.sendRequestAsync = jest.fn().mockResolvedValue(mockResult);
    const spy = jest.spyOn(backendService.messageHandler, 'sendRequestAsync').mockResolvedValue(mockResult);
    const expectedResult: Observable<Item[]> = facade.getFittings(systemName, categoryName);
    expect(spy).toHaveBeenCalledWith(GlobalConstants.GetFittingsBySystemNameAndCategory, [systemName, categoryName, false]);
    expectedResult.subscribe((result) => {
      expect(result).toEqual(mockResult);
    });
  });

  it('should execute paste fitting action', () => {
    const replaceFitting: PastedItemsInfo[] = [];
    backendService.messageHandler.sendRequestAsync = jest.fn();

    facade.executePasteItemsAction(replaceFitting);

    expect(backendService.messageHandler.sendRequestAsync).toHaveBeenCalledWith(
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
        destCategory: 'destCategory',
        isDestCustomContent: 'false',
      },
    ];
    const fittingStatus: PastedItemsInfo[] = [];
    backendService.messageHandler.sendRequestAsync = jest.fn().mockResolvedValue(fittingStatus);
    facade.checkForDuplicateItems(pastedItemInfo).then((result) => {
      expect(backendService.messageHandler.sendRequestAsync).toHaveBeenCalledWith(
        GlobalConstants.CheckForDuplicateItems,
        [pastedItemInfo]
      );
      expect(result).toEqual(fittingStatus);
      done();
    });
  });
  
  it('should return a list of systems', () => {
    // Arrange
    const systems: SystemInfo[] = [
      {
        name: 'System 1',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false
      }
    ];

    jest.spyOn(dataService, 'InitializeSystemInfo').mockReturnValue(of(systems));

    // Act
    facade.getSystems().subscribe((result) => {
      // Assert
      expect(result).toEqual(systems);
    });
  });
});
