/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { ManageModePanelFrameFacade } from './manage-mode-panel-frame-facade';
import { Store } from '@ngrx/store';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { BackendService } from '../../../../../utils/src/lib/sysque-backend/backend.service';
import { SystemStateManager } from '../../../../../utils/src/lib/system-state-manager.service';
import { BehaviorSubject, EMPTY, catchError, of } from 'rxjs';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { InitializeSystemInfo, sendPopupRoutingAction } from '../toolbelt.actions';
import { selectSystemInfo } from '../tool-belt.selector';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { GlobalConstants } from '../../constants/global-constants';
import { PastedItemsInfo } from '../../models/pasted-items-info';
import { TooltipItem } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tooltip-item';
import { ImageDescriptionType } from '../../../../../../shared/ui/src/lib/enums/image-description-type';
import { DataInitializerService } from '../../../../../utils/src/lib/sysque-backend/data-initializer.service';

describe('ManageModePanelFrameFacade', () => {
  let facade: ManageModePanelFrameFacade;
  let store: Store;
  let localStorageService: LocalStorageService = <LocalStorageService>(<unknown>{
    updateDispatchLocalStorage: jest.fn(),
    localStorageUpdate$: jest.fn().mockReturnValue(new BehaviorSubject<string>('')),
  });
  let backendService = <BackendService>(<unknown>{
    messageHandler: {
      sendRequestAsync: jest.fn(),
    },
  });
  let dataService = <DataInitializerService>(<unknown>{
    InitializeSystemInfo: jest.fn().mockReturnValue(of([])),
  });
  let stateManager: SystemStateManager;

  const item: Item = {
    descriptionInstance: 'Test Description',
    descriptionType: '',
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
        ManageModePanelFrameFacade,
        { provide: Store, useValue: { dispatch: jest.fn() } },
        {
          provide: LocalStorageService,
          useValue: {
            updateStorage: jest.fn(),
            updateDispatchLocalStorage: jest.fn(),
            getStorage: jest.fn(),
            localStorageUpdate$: of('test'),
          },
        },
        { provide: BackendService, useValue: { messageHandler: { sendRequestAsync: jest.fn() } } },
        {
          provide: SystemStateManager,
          useValue: {
            selectSystemsForDestination: jest.fn().mockReturnValue(of([])),
            selectSystemsForSource: jest.fn().mockReturnValue(of([])),
            selectFittingForDestination: jest.fn().mockReturnValue(of([])),
            selectFittingForSource: jest.fn().mockReturnValue(of([])),
            selectCategoriesForSource: jest.fn().mockReturnValue(of([])),
            selectCategoriesForDestination: jest.fn().mockReturnValue(of([])),
            getManageModeSourceState: jest.fn(),
            getManageModeDestinationState: jest.fn(),
            getDockedModeState: jest.fn(),
            getAddFittingModeState: jest.fn(),
            saveChanges: jest.fn(),
            resetFittingMode: jest.fn(),
            resetManageMode: jest.fn(),
            executePasteItemsAction: jest.fn(),
            checkIfAlreadyExistsInDestination: jest.fn(),
            getReplaceItemsUpdate: jest.fn(),
            getLocalStorageUpdateForCopiedItems: jest.fn(),
            getLocalStorageForHangerSetUpStatus: jest.fn(),
            checkForDuplicateItemsInDestForCopyCategory: jest.fn(),
            logicToExecuteForCopyCategory: jest.fn(),
            setManageModeDestinationState: jest.fn(),
          },
        },
        { provide: DataInitializerService, useValue: dataService }
      ],
    });

    facade = TestBed.inject(ManageModePanelFrameFacade);
    store = TestBed.inject(Store);
    localStorageService = TestBed.inject(LocalStorageService);
    backendService = TestBed.inject(BackendService);
    dataService = TestBed.inject(DataInitializerService);
    stateManager = TestBed.inject(SystemStateManager);
  });

  it('should be created', () => {
    expect(facade).toBeTruthy();
  });

  it('should select systems for destination', (done) => {
    facade.selectSystemsForDestination().subscribe(() => {
      expect(stateManager.selectSystemsForDestination).toHaveBeenCalled();
      done();
    });
  });

  it('should select systems for source', (done) => {
    facade.selectSystemsForSource().subscribe(() => {
      expect(stateManager.selectSystemsForSource).toHaveBeenCalled();
      done();
    });
  });

  it('should select fitting for destination', (done) => {
    const fittings: Item[] = [];
    stateManager.selectFittingForDestination = jest.fn().mockReturnValue(of(fittings));

    facade.selectFittingForDestination().subscribe((result) => {
      expect(stateManager.selectFittingForDestination).toHaveBeenCalled();
      expect(result).toEqual(fittings);
      done();
    });
  });

  it('should select fitting for source', (done) => {
    const fittings: Item[] = [];
    stateManager.selectFittingForSource = jest.fn().mockReturnValue(of(fittings));

    facade.selectFittingForSource().subscribe((result) => {
      expect(stateManager.selectFittingForSource).toHaveBeenCalled();
      expect(result).toEqual(fittings);
      done();
    });
  });

  it('should select categories for source system', (done) => {
    const categories: TabDescription[] = [];
    stateManager.selectCategoriesForSource = jest.fn().mockReturnValue(of(categories));

    facade.selectCategoriesForSourceSystem().subscribe((result) => {
      expect(stateManager.selectCategoriesForSource).toHaveBeenCalled();
      expect(result).toEqual(categories);
      done();
    });
  });

  it('should select categories for destination system', (done) => {
    const categories: TabDescription[] = [];
    stateManager.selectCategoriesForDestination = jest.fn().mockReturnValue(of(categories));

    facade.selectCategoriesForDestinationSystem().subscribe((result) => {
      expect(stateManager.selectCategoriesForDestination).toHaveBeenCalled();
      expect(result).toEqual(categories);
      done();
    });
  });

  it('should get manage mode source state', () => {
    const state: SysqueElectricalState = new SysqueElectricalState();
    stateManager.getManageModeSourceState = jest.fn().mockReturnValue(state);

    const result = facade.getManageModeSourceState();

    expect(stateManager.getManageModeSourceState).toHaveBeenCalled();
    expect(result).toEqual(state);
  });

  it('should get manage mode destination state', () => {
    const state: SysqueElectricalState = new SysqueElectricalState();
    stateManager.getManageModeDestinationState = jest.fn().mockReturnValue(state);

    const result = facade.getManageModeDestinationState();

    expect(stateManager.getManageModeDestinationState).toHaveBeenCalled();
    expect(result).toEqual(state);
  });

  it('should update localStorage when updateLocalStorage is called', () => {
    const key = 'testKey';
    const value = 'testValue';
    jest.spyOn(localStorageService, 'updateDispatchLocalStorage');
    facade.updateLocalStorage(key, value);
    expect(localStorageService.updateDispatchLocalStorage).toHaveBeenCalled();
  });

  it('should dispatch sendPopupRoutingAction when sendPopupRoutingAction is called', () => {
    const route = 'testRoute';
    const width = 100;
    const height = 100;
    facade.sendPopupRoutingAction(route, width, height);
    expect(store.dispatch).toHaveBeenCalledWith(sendPopupRoutingAction({ route, width, height }));
  });

  it('should save changes when saveChanges is called', () => {
    const actionName = 'testAction';
    facade.saveChanges(actionName);
    expect(stateManager.saveChanges).toHaveBeenCalledWith(actionName);
  });

  it('should reset fitting mode state when resetFittingModeState is called', () => {
    facade.resetFittingModeState();
    expect(stateManager.resetFittingMode).toHaveBeenCalled();
  });

  it('should reset manage state when resetManageState is called', () => {
    facade.resetManageState();
    expect(stateManager.resetManageMode).toHaveBeenCalled();
  });

  it('should get docked mode state when resetDockedState is called', () => {
    facade.resetDockedState();
    expect(stateManager.getDockedModeState).toHaveBeenCalled();
  });

  it('should get docked mode state when getDockedState is called', () => {
    const state: SysqueElectricalState = new SysqueElectricalState();
    stateManager.getDockedModeState = jest.fn().mockReturnValue(state);

    const result = facade.getDockedState();

    expect(stateManager.getDockedModeState).toHaveBeenCalled();
    expect(result).toEqual(state);
  });

  it('should get add fitting mode state when getAddFittingState is called', () => {
    const state: SysqueElectricalState = new SysqueElectricalState();
    stateManager.getAddFittingModeState = jest.fn().mockReturnValue(state);

    const result = facade.getAddFittingState();

    expect(stateManager.getAddFittingModeState).toHaveBeenCalled();
    expect(result).toEqual(state);
  });

  it('should send request to get fittings list when notifyGetFittingsListAction is called', (done) => {
    const systemName = 'testSystem';
    const categoryName = 'testCategory';
    const items: Item[] = [];
    backendService.messageHandler.sendRequestAsync = jest.fn().mockResolvedValue(items);
    const resultObservable = facade.notifyGetFittingsListAction(systemName, categoryName);
    resultObservable.subscribe(result => {
      expect(backendService.messageHandler.sendRequestAsync).toHaveBeenCalledWith('GetFittingsBySystemNameAndCategory', [
        systemName,
        categoryName,
        false
      ]);
      expect(result).toEqual(items);
      done();
    });
  });

  it('should send request to get category list when notifyGetCategoryListAction is called', (done) => {
    const systemName = 'testSystem';
    const categories: TabDescription[] = [];
    backendService.messageHandler.sendRequestAsync = jest.fn().mockResolvedValue(categories);
    facade.notifyGetCategoryListAction(systemName).pipe(catchError(() => EMPTY)).subscribe((result) => {
      expect(backendService.messageHandler.sendRequestAsync).toHaveBeenCalledWith('GetCategories', [systemName]);
      expect(result).toEqual(categories);
      done();
    });
  });

  it('should update system list', (done) => {
    const mockSourceState: SysqueElectricalState = new SysqueElectricalState();
    const mockDestinationState: SysqueElectricalState = new SysqueElectricalState();
    const mockSystemInfo: SystemInfo[] = [];
    stateManager.getManageModeSourceState = jest.fn().mockReturnValue(mockSourceState);
    stateManager.getManageModeDestinationState = jest.fn().mockReturnValue(mockDestinationState);
    stateManager.setManageModeSourceState = jest.fn();
    stateManager.setManageModeDestinationState = jest.fn();
    store.dispatch = jest.fn();
    store.select = jest.fn().mockReturnValue(of(mockSystemInfo));

    facade.updateSystemList();

    setTimeout(() => {
      expect(stateManager.getManageModeSourceState).toHaveBeenCalled();
      expect(stateManager.getManageModeDestinationState).toHaveBeenCalled();
      expect(store.dispatch).toHaveBeenCalledWith(InitializeSystemInfo());
      expect(store.select).toHaveBeenCalledWith(selectSystemInfo);
      expect(stateManager.setManageModeSourceState).toHaveBeenCalledWith(mockSourceState);
      expect(stateManager.setManageModeDestinationState).toHaveBeenCalledWith(mockDestinationState);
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

  it('should not call backend service when systemName is not provided', () => {
    const systemName = '';
    const sendRequestSpy = jest.spyOn(backendService.messageHandler, 'sendRequestAsync');

    const result = facade.notifyGetCategoryListAction(systemName);

    expect(sendRequestSpy).not.toHaveBeenCalled();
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
    jest.spyOn(backendService.messageHandler, 'sendRequestAsync')
      .mockReturnValue(Promise.resolve(mockResult));

    facade.getFittings(systemName, categoryName).subscribe({
      next: (result) => {
        expect(result).toEqual(mockResult);
        done();
      },
      error: done.fail
    });

    expect(backendService.messageHandler.sendRequestAsync)
      .toHaveBeenCalledWith(GlobalConstants.GetFittingsBySystemNameAndCategory, [systemName, categoryName, false]);
  });

  it('should return the localStorageUpdate$ observable', () => {
    const localStorageUpdateValue = 'testValue';
    const localStorageUpdate$ = of(localStorageUpdateValue);
    jest.spyOn(facade, 'getLocalStorageUpdate').mockReturnValue(localStorageUpdate$);

    const result$ = facade.getLocalStorageUpdate();

    expect(result$).toEqual(localStorageUpdate$);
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
        destCategory: 'DestCategory',
        isDestCustomContent: 'false',
      },
    ];
    const fittingStatus: PastedItemsInfo[] = [];
    backendService.messageHandler.sendRequestAsync = jest.fn().mockResolvedValue(fittingStatus);
  
    facade.checkForDuplicateItemsInDestination(pastedItemInfo).then(result => {
      expect(backendService.messageHandler.sendRequestAsync).toHaveBeenCalledWith(GlobalConstants.CheckForDuplicateItems, [
        pastedItemInfo,
      ]);
      expect(result).toEqual(fittingStatus);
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

  it('should get local storage for hanger set up status', () => {
    const expectedValue = true;
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(expectedValue);

    const result = facade.getLocalStorageForHangerSetUpStatus();

    expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CopyCategoryIsHangerSetUp);
    expect(result).toEqual(expectedValue);
  });

  it('should execute logic for copying category', () => {
    const isReplace = true;
    jest.spyOn(backendService.messageHandler, 'sendRequestAsync');

    facade.logicToExecuteForCopyCategory(isReplace);

    expect(backendService.messageHandler.sendRequestAsync).toHaveBeenCalledWith(
      GlobalConstants.LogicToExecuteForCopyCategory,
      [isReplace]
    );
  });

  it('should check for duplicate items in destination for copy category', (done) => {
    const items: PastedItemsInfo[] = [];
    const expectedResult = true;
    backendService.messageHandler.sendRequestAsync = jest.fn().mockResolvedValue(Promise.resolve(expectedResult));
    const result = facade.checkForDuplicateItemsInDestForCopyCategory(items);
  
    result.subscribe({
      next: (value) => {
        expect(value).toEqual(expectedResult);
        done();
      },
      error: done.fail,
    });
    expect(backendService.messageHandler.sendRequestAsync).toHaveBeenCalledWith(
      GlobalConstants.CheckForDuplicateItemsInDestForCopyCategory,
      [items]
    );
  });

  it('should update the current manage mode destination state', () => {
    // Arrange
    const state: SysqueElectricalState = new SysqueElectricalState();
    const updateStorageSpy = jest.spyOn(localStorageService, 'updateStorage');
    const setManageModeDestinationStateSpy = jest.spyOn(stateManager, 'setManageModeDestinationState');

    // Act
    facade.setManageModeDestinationState(state);

    // Assert
    expect(setManageModeDestinationStateSpy).toHaveBeenCalledWith(state);
  });

  it('should return the value of CanExecutePasteLogic from localStorage', () => {
    const expectedValue = true;
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(expectedValue);

    const result = facade.getLocalStorageForDuplicateKeyStatus();

    expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CanExecutePasteLogic);
    expect(result).toEqual(expectedValue);
  });

  it('should execute logic for hanger copy category', () => {
    const items: PastedItemsInfo[] = [
      {
        srcSystemName: 'sourceSystem',
        destSystemName: 'DestSystem',
        category: 'Sourcecategory',
        copiedItem: item,
        isDuplicate: false,
        isReplace: false,
        isReplaceAll: false,
        isCancel: false,
        destCategory: 'DestCategory',
        isDestCustomContent: 'false',
      },
    ];
    const isSetUp = true;
    jest.spyOn(backendService.messageHandler, 'sendRequestAsync');

    facade.logicToExecuteForHangerCopyCategory(items, isSetUp);

    expect(backendService.messageHandler.sendRequestAsync).toHaveBeenCalledWith(
      'LogicToExecuteForHangerCopyCategory',
      [items, isSetUp]
    );
  });

  it('should dispatch sendPopupRoutingAction when sendPopupRoutingAction is called', () => {
    const route = 'testRoute';
    const width = 100;
    const height = 100;
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.sendPopupRoutingAction(route, width, height);

    expect(dispatchSpy).toHaveBeenCalledWith(sendPopupRoutingAction({ route, width, height }));
  });


  it('should return localStorageUpdate$ observable on getLocalStorageUpdate call', () => {
    const localStorageUpdate$ = new BehaviorSubject<string>('');
    localStorageService.localStorageUpdate$ = localStorageUpdate$;
  
    const result = facade.getLocalStorageUpdate();
  
    expect(result).toEqual(localStorageUpdate$);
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