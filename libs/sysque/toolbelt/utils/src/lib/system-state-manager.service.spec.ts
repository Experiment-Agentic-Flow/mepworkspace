
import { NgZone } from '@angular/core';
import { LocalStorageService } from '../../../../toolbelt/utils/src/lib/local-storage/local-storage.service';
import { SysQueStateService } from '../../../../toolbelt/utils/src/lib/sysque-electrical-state/sysque-elecrical-state.service';
import { SystemStateManager } from '../../../../toolbelt/utils/src/lib/system-state-manager.service';
import { SysqueElectricalState } from '../../../../toolbelt/feature/src/lib/models/sysque-electrical-state';
import { GlobalConstants } from '../../../feature/src/lib/constants/global-constants';

describe('SystemStateManager', () => {
  let service: SystemStateManager;
  let sysQueStateService: SysQueStateService;
  let localStorageService: LocalStorageService;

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
    service.fromAddFittingModeToDockedMode();
    expect(spy).toHaveBeenCalled();
  });

  it('should transition from add fitting mode to manage mode', () => {
    const spy1 = jest.spyOn(sysQueStateService, 'setManageSrcState');
    const spy2 = jest.spyOn(sysQueStateService, 'setManageDestState');
    service.fromAddFittingModeToManageMode();
    expect(spy1).toHaveBeenCalled();
    expect(spy2).toHaveBeenCalled();
  });

  it('should transition from manage mode to add fitting mode', () => {
    const spy = jest.spyOn(sysQueStateService, 'setElectricalState');
    service.fromManageModeToAddFittingMode();
    expect(spy).toHaveBeenCalled();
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

  it('should save changes and transition from docked mode to add fitting mode', () => {
    const spy = jest.spyOn(service, 'fromDockedModeToAddFittingMode');
    service.saveChanges(GlobalConstants.Docked2Fitting);
    expect(spy).toHaveBeenCalled();
  });

  it('should save changes and transition from add fitting mode to docked mode', () => {
    const spy = jest.spyOn(service, 'fromAddFittingModeToDockedMode');
    service.saveChanges(GlobalConstants.Fitting2Docked);
    expect(spy).toHaveBeenCalled();
  });

  it('should save changes and transition from add fitting mode to manage mode', () => {
    const spy = jest.spyOn(service, 'fromAddFittingModeToManageMode');
    service.saveChanges(GlobalConstants.Fitting2Manage);
    expect(spy).toHaveBeenCalled();
  });

  it('should save changes and transition from manage mode to add fitting mode', () => {
    const spy = jest.spyOn(service, 'fromManageModeToAddFittingMode');
    service.saveChanges(GlobalConstants.Manage2Fitting);
    expect(spy).toHaveBeenCalled();
  });

  it('should not transition for an unknown workflow key', () => {
    const spyDockedToAdd = jest.spyOn(service, 'fromDockedModeToAddFittingMode');
    const spyAddToDocked = jest.spyOn(service, 'fromAddFittingModeToDockedMode');
    const spyAddToManage = jest.spyOn(service, 'fromAddFittingModeToManageMode');
    const spyManageToAdd = jest.spyOn(service, 'fromManageModeToAddFittingMode');
    service.saveChanges('UnknownKey');
    expect(spyDockedToAdd).not.toHaveBeenCalled();
    expect(spyAddToDocked).not.toHaveBeenCalled();
    expect(spyAddToManage).not.toHaveBeenCalled();
    expect(spyManageToAdd).not.toHaveBeenCalled();
  });

  it('should reset fitting mode', () => {
    const spySetElectricalState = jest.spyOn(sysQueStateService, 'setElectricalState');
    jest.spyOn(localStorage, 'setItem');
    const spyResetManageMode = jest.spyOn(service, 'resetManageMode');

    service.resetFittingMode();

    expect(spySetElectricalState).toHaveBeenCalledWith(new SysqueElectricalState());
    expect(spyResetManageMode).toHaveBeenCalled();
  });

  it('should set add fitting state', () => {
    const spy = jest.spyOn(sysQueStateService, 'setElectricalState');
    service.resetFittingMode();
    expect(spy).toHaveBeenCalledWith(new SysqueElectricalState());
  });

  it('should get docked mode state from local storage', () => {
    const spy = jest.spyOn(sysQueStateService, 'setElectricalState');
    service.fromDockedModeToAddFittingMode();
    expect(spy).toHaveBeenCalled();
  });  
});