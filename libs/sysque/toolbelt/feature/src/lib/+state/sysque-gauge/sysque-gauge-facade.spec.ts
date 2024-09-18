/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { SysQueGaugeFacade } from './sysque-gauge-facade';
import { SysQueGaugeService } from '../../../../../utils/src/lib/sysque-backend/sysque-gauge-service';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { TestBed } from '@angular/core/testing';
import { GlobalConstants } from '../../constants/global-constants';
import { ImageDescriptionType } from '../../../../../../shared/ui/src/lib/enums/image-description-type';
import { SystemStateManager } from '../../../../../utils/src/lib/system-state-manager.service';
import { set } from 'date-fns';

describe('SysQueGaugeFacade', () => {
  let facade: SysQueGaugeFacade;
  let gaugeService: SysQueGaugeService;
  let localStorageService: LocalStorageService;
  let systemStateManager: SystemStateManager;

  localStorageService = {} as LocalStorageService;
  localStorageService.getStorage = jest.fn().mockReturnValue('test');
  gaugeService = <SysQueGaugeService>(<unknown>{
    rotateSysQueConnect: jest.fn(),
    initializeSysQueGauge: jest.fn(),
    closeWindow: jest.fn(),
    getSysQueConnectFittingVariables: jest.fn(),
    getSelectedElementSystemName: jest.fn(),
    messageHandler: {
      sendRequestAsync: jest.fn(),
    } as any,
  });
  systemStateManager = <SystemStateManager>(<unknown>{ 
    setDockedState: jest.fn(),    
  }) as SystemStateManager;

  const state: SysqueElectricalState = {
    selectedSystem: 'system',
    selectedCategory: 'category',
    onlyFittingProcess: false,
    isHangerNeeded: false,
    systemList: [],
    categoryList: [],
    fittingList: [],
    checkBoxConfigs: [],
    isCableTrayClearanceNeeded: false,
    showCategoryList: false,
    showAddFittingBtn: false,
    processingEnabled: undefined,
    showNonStandard: undefined,
    cableTrayNumberText: [],
    projectName: '',
    projectAndPanelName: [],
    wirefillSpec: '',
  };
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
    height: '',
  };
  beforeEach(() => {
    localStorageService.getStorage = jest.fn().mockReturnValue(state);
    localStorageService.updateDispatchLocalStorage = jest.fn();
    localStorageService.updateStorage = jest.fn();
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        facade,
        {
          provide: LocalStorageService,
          useClass: localStorageService,
        },
        {
          provide: SysQueGaugeService,
          useClass: gaugeService,
        },
      ],
    });

    facade = new SysQueGaugeFacade(gaugeService, localStorageService, systemStateManager);
  });

  it('should be created', () => {
    expect(facade).toBeTruthy();
  });

  it('should update local storage', () => {
    const key = 'testKey';
    const value = 'testValue';
    jest.spyOn(localStorageService, 'updateDispatchLocalStorage');
    facade.updateLocalStorage(key, value);
    expect(localStorageService.updateDispatchLocalStorage).toHaveBeenCalledWith(key, value);
  });  

  it('should get system state', () => {
    const expectedState: SysqueElectricalState = {
      selectedSystem: 'system',
      selectedCategory: 'category',
      onlyFittingProcess: false,
      isHangerNeeded: false,
      systemList: [],
      categoryList: [],
      fittingList: [],
      checkBoxConfigs: [],
      isCableTrayClearanceNeeded: false,
      showCategoryList: false,
      showAddFittingBtn: false,
      processingEnabled: undefined,
      showNonStandard: undefined,
      cableTrayNumberText: [],
      projectName: '',
      projectAndPanelName: [],
      wirefillSpec: '',
    };
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(expectedState);
    const result = facade.getSystemState();
    expect(result).toEqual(expectedState);
  });

  it('should rotate SysQue Connect', () => {
    const angle = '90'; // Add angle value here
    jest.spyOn(gaugeService, 'rotateSysQueConnect');
    facade.rotateSysQueConnect(angle);
    expect(gaugeService.rotateSysQueConnect).toHaveBeenCalledWith(angle);
  });

  it('should initialize SysQue Gauge', () => {
    jest.spyOn(gaugeService, 'initializeSysQueGauge');
    facade.initializeSysQueGauge();
    expect(gaugeService.initializeSysQueGauge).toHaveBeenCalled();
  });

  it('should close window', () => {
    facade.closeWindow();
    expect(gaugeService.closeWindow).toHaveBeenCalled();
  });

  it('should retrieve the SysQue connect fitting variables', async () => {
    const expectedVariables: string[] = ['variable1', 'variable2'];

    jest.spyOn(gaugeService, 'getSysQueConnectFittingVariables').mockResolvedValue(expectedVariables);

    const result = await facade.getSysQueConnectFittingVariables();

    expect(gaugeService.getSysQueConnectFittingVariables).toHaveBeenCalled();
    expect(result).toEqual(expectedVariables);
  });

  it('should retrieve the existing dockable state from local storage', () => {
    const expectedState: SysqueElectricalState = {
      selectedSystem: 'system',
      selectedCategory: 'category',
      onlyFittingProcess: false,
      isHangerNeeded: false,
      systemList: [],
      categoryList: [],
      fittingList: [],
      checkBoxConfigs: [],
      isCableTrayClearanceNeeded: false,
      showCategoryList: false,
      showAddFittingBtn: false,
      processingEnabled: undefined,
      showNonStandard: undefined,
      cableTrayNumberText: [],
      projectName: '',
      projectAndPanelName: [],
      wirefillSpec: '',
    };
  
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(expectedState);
  
    const result = facade.getExistingDockableState();
  
    expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.EXISTING_DOCK_STATE);
    expect(result).toEqual(expectedState);
  });

  it('should get selected system name', () => {
    const expectedSystemName = 'testSystemName';
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(expectedSystemName);

    const result = facade.getSelectedSystemName();

    expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.SELECTED_SYSTEM_NAME);
    expect(result).toEqual(expectedSystemName);
  });

  it('should update dockable state', () => {
    const state: SysqueElectricalState = {
      selectedSystem: 'system',
      selectedCategory: 'category',
      onlyFittingProcess: false,
      isHangerNeeded: false,
      systemList: [],
      categoryList: [],
      fittingList: [],
      checkBoxConfigs: [],
      isCableTrayClearanceNeeded: false,
      showCategoryList: false,
      showAddFittingBtn: false,
      processingEnabled: undefined,
      showNonStandard: undefined,
      cableTrayNumberText: [],
      projectName: '',
      projectAndPanelName: [],
      wirefillSpec: '',
    };

    jest.spyOn(systemStateManager, 'setDockedState');
    facade.updateDockableState(state);
    expect(systemStateManager.setDockedState).toHaveBeenCalledWith(state);
  });

  it('should retrieve the selected element system name', async () => {
    const expectedSystemName = 'testSystemName';

    jest.spyOn(gaugeService, 'getSelectedElementSystemName').mockResolvedValue(expectedSystemName);

    const result = await facade.getSelectedElementSystemName();

    expect(gaugeService.getSelectedElementSystemName).toHaveBeenCalled();
    expect(result).toEqual(expectedSystemName);
  });
});

