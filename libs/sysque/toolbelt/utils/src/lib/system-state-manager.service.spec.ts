
import { NgZone } from '@angular/core';
import { LocalStorageService } from '../../../../toolbelt/utils/src/lib/local-storage/local-storage.service';
import { SysQueStateService } from '../../../../toolbelt/utils/src/lib/sysque-electrical-state/sysque-elecrical-state.service';
import { SystemStateManager } from '../../../../toolbelt/utils/src/lib/system-state-manager.service';
import { SysqueElectricalState } from '../../../../toolbelt/feature/src/lib/models/sysque-electrical-state';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { ImageDescriptionType } from '../../../../shared/ui/src/lib/enums/image-description-type';

describe('SystemStateManager', () => {
  let service: SystemStateManager;
  let sysQueStateService: SysQueStateService;
  let localStorageService: LocalStorageService;

  const fittingList: Item = {
    name: 'test',
    itemType: 'type',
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
  const dockState: SysqueElectricalState = {
    fittingList: [fittingList],
    systemList: [],
    categoryList: [],
    selectedCategory: '',
    selectedSystem: '',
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

  beforeEach(() => {
    const zone = new NgZone({}); 
    localStorageService = new LocalStorageService(zone); 
    sysQueStateService = new SysQueStateService(localStorageService);
    service = new SystemStateManager(sysQueStateService, localStorageService);
  });

  it('should be created', () => {
    expect(service).toBeDefined();
  });

  it('should transition from docked mode to add fitting mode', () => {
    const spy = jest.spyOn(sysQueStateService, 'setElectricalState');
    service.fromDockedModeToAddFittingMode();
    expect(spy).toHaveBeenCalled();
  });

  it('should transition from add fitting mode to docked mode', () => {
    const spy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');
    const spy1 = jest.spyOn(sysQueStateService, 'getElectricalState').mockReturnValue(dockState);
    service.fromAddFittingModeToDockedMode();
    expect(spy).toHaveBeenCalled();
    expect(spy1).toHaveBeenCalled();
  });

  it('should transition from add fitting mode to manage mode', () => {
    const spy1 = jest.spyOn(sysQueStateService, 'setManageSrcState');
    const spy2 = jest.spyOn(sysQueStateService, 'setManageDestState');
    const spy3 = jest.spyOn(sysQueStateService, 'getElectricalState').mockReturnValue(dockState);
    service.fromAddFittingModeToManageMode();
    expect(spy1).toHaveBeenCalled();
    expect(spy2).toHaveBeenCalled();
    expect(spy3).toHaveBeenCalled();
  });

  it('should transition from manage mode to add fitting mode', () => {
    const spy = jest.spyOn(sysQueStateService, 'setElectricalState');
    const spy1 = jest.spyOn(sysQueStateService, 'getManageSrcState').mockReturnValue(dockState);
    service.fromManageModeToAddFittingMode();
    expect(spy).toHaveBeenCalled();
    expect(spy1).toHaveBeenCalled();
  });

  it('should reset manage mode', () => {
    const spy1 = jest.spyOn(sysQueStateService, 'setManageSrcState');
    const spy2 = jest.spyOn(sysQueStateService, 'setManageDestState');
    service.resetManageMode();
    expect(spy1).toHaveBeenCalledWith(new SysqueElectricalState());
    expect(spy2).toHaveBeenCalledWith(new SysqueElectricalState());
  });

  it('should get add fitting mode state', () => {
    const spy = jest.spyOn(sysQueStateService, 'getElectricalState');
    service.getAddFittingModeState();
    expect(spy).toHaveBeenCalled();
  });

  it('should get manage mode destination state', () => {
    const spy = jest.spyOn(sysQueStateService, 'getManageDestState');
    service.getManageModeDestinationState();
    expect(spy).toHaveBeenCalled();
  });

  it('should get manage mode source state', () => {
    const spy = jest.spyOn(sysQueStateService, 'getManageSrcState');
    service.getManageModeSourceState();
    expect(spy).toHaveBeenCalled();
  });

  it('should select fitting for source', () => {
    const spy = jest.spyOn(sysQueStateService, 'getManageSrcState');
    service.selectFittingForSource();
    expect(spy).toHaveBeenCalled();
  });

  it('should select fitting for destination', () => {
    const spy = jest.spyOn(sysQueStateService, 'getManageDestState');
    service.selectFittingForDestination();
    expect(spy).toHaveBeenCalled();
  });

  it('should select systems for source', () => {
    const spy = jest.spyOn(sysQueStateService, 'getManageSrcState');
    service.selectSystemsForSource();
    expect(spy).toHaveBeenCalled();
  });

  it('should select systems for destination', () => {
    const spy = jest.spyOn(sysQueStateService, 'getManageDestState');
    service.selectSystemsForDestination();
    expect(spy).toHaveBeenCalled();
  });

  it('should select categories for destination', () => {
    const spy = jest.spyOn(sysQueStateService, 'getManageDestState');
    service.selectCategoriesForDestination();
    expect(spy).toHaveBeenCalled();
  });

  it('should select categories for source', () => {
    const spy = jest.spyOn(sysQueStateService, 'getManageSrcState');
    service.selectCategoriesForSource();
    expect(spy).toHaveBeenCalled();
  });

  it('should set add fitting state', () => {
    const spy = jest.spyOn(sysQueStateService, 'setElectricalState');
    service.setAddFittingState(new SysqueElectricalState());
    expect(spy).toHaveBeenCalledWith(new SysqueElectricalState());
  });

  it('should set manage mode source state', () => {
    const spy = jest.spyOn(sysQueStateService, 'setManageSrcState');
    service.setManageModeSourceState(new SysqueElectricalState());
    expect(spy).toHaveBeenCalledWith(new SysqueElectricalState());
  });

  it('should set manage mode destination state', () => {
    const spy = jest.spyOn(sysQueStateService, 'setManageDestState');
    service.setManageModeDestinationState(new SysqueElectricalState());
    expect(spy).toHaveBeenCalledWith(new SysqueElectricalState());
  });
});