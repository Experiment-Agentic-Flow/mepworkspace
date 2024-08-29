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

describe('SysQueGaugeFacade', () => {
  let facade: SysQueGaugeFacade;
  let gaugeService: SysQueGaugeService;
  let localStorageService: LocalStorageService;

  localStorageService = {} as LocalStorageService;
  localStorageService.getStorage = jest.fn().mockReturnValue('test');
  gaugeService = <SysQueGaugeService>(<unknown>{
    rotateSysQueConnect: jest.fn(),
    initializeSysQueGauge: jest.fn(),
    closeWindow: jest.fn(),
    getSysQueConnectFittingVariables: jest.fn(),
    messageHandler: {
      sendRequestAsync: jest.fn(),
    } as any,
  });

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

    facade = new SysQueGaugeFacade(gaugeService, localStorageService);
  });

  it('should be created', () => {
    expect(facade).toBeTruthy();
  });

  it('should update local storage', () => {
    const key = 'testKey';
    const value = 'testValue';
    jest.spyOn(localStorageService, 'updateStorage');
    facade.updateLocalStorage(key, value);
    expect(localStorageService.updateStorage).toHaveBeenCalledWith(key, value);
  });

  it('should update system state', () => {
    jest.spyOn(localStorageService, 'updateDispatchLocalStorage');
    facade.updateSystemState(state);
    expect(localStorageService.updateDispatchLocalStorage).toHaveBeenCalledWith(
      GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY,
      state
    );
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
});

