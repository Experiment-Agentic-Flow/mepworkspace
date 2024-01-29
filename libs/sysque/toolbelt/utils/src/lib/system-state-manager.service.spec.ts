import { GlobalConstants } from "../../../../toolbelt/feature/src/lib/constants/global-constants";
import { SystemStateManager } from "./system-state-manager.service";

describe('SystemStateManager', () => {
    let service: SystemStateManager;
  
    beforeEach(() => {
      service = new SystemStateManager();
      localStorage.clear();
    });
  
    it('should call fromDockedModeToAddFittingMode on saveChanges call with Docked2Fitting key', () => {
      const spy = jest.spyOn(service, 'fromDockedModeToAddFittingMode');
      service.saveChanges(GlobalConstants.Docked2Fitting);
      expect(spy).toHaveBeenCalled();
    });
  
    it('should call fromAddFittingModeToDockedMode on saveChanges call with Fitting2Docked key', () => {
      const spy = jest.spyOn(service, 'fromAddFittingModeToDockedMode');
      service.saveChanges(GlobalConstants.Fitting2Docked);
      expect(spy).toHaveBeenCalled();
    });
  
    it('should call fromAddFittingModeToManageMode on saveChanges call with Fitting2Manage key', () => {
      const spy = jest.spyOn(service, 'fromAddFittingModeToManageMode');
      service.saveChanges(GlobalConstants.Fitting2Manage);
      expect(spy).toHaveBeenCalled();
    });
  
    it('should call fromManageModeToAddFittingMode on saveChanges call with Manage2Fitting key', () => {
      const spy = jest.spyOn(service, 'fromManageModeToAddFittingMode');
      service.saveChanges(GlobalConstants.Manage2Fitting);
      expect(spy).toHaveBeenCalled();
    });
  
    it('should not call any method on saveChanges call with unknown key', () => {
      const spy1 = jest.spyOn(service, 'fromDockedModeToAddFittingMode');
      const spy2 = jest.spyOn(service, 'fromAddFittingModeToDockedMode');
      const spy3 = jest.spyOn(service, 'fromAddFittingModeToManageMode');
      const spy4 = jest.spyOn(service, 'fromManageModeToAddFittingMode');
      service.saveChanges('unknownKey');
      expect(spy1).not.toHaveBeenCalled();
      expect(spy2).not.toHaveBeenCalled();
      expect(spy3).not.toHaveBeenCalled();
      expect(spy4).not.toHaveBeenCalled();
    });
  
    it('should update state properties and local storage correctly on fromDockedModeToAddFittingMode call', () => {
      localStorage.setItem(GlobalConstants.DOCKED_SYSTEM_STATE, 'testState');
      service.fromDockedModeToAddFittingMode();
      expect(service.dockedModeState).toBe('testState');
      expect(service.addFittingModeState).toBe('testState');
      expect(localStorage.getItem(GlobalConstants.ADD_FITTING_SYSTEM_STATE)).toBe('testState');
    });
  
    it('should update state properties and local storage correctly on fromAddFittingModeToDockedMode call', () => {
      localStorage.setItem(GlobalConstants.ADD_FITTING_SYSTEM_STATE, 'testState');
      service.fromAddFittingModeToDockedMode();
      expect(service.addFittingModeState).toBe('testState');
      expect(service.dockedModeState).toBe('testState');
      expect(localStorage.getItem(GlobalConstants.DOCKED_SYSTEM_STATE)).toBe('testState');
    });
  
    it('should update state properties and local storage correctly on fromAddFittingModeToManageMode call', () => {
      localStorage.setItem(GlobalConstants.ADD_FITTING_SYSTEM_STATE, 'testState');
      service.fromAddFittingModeToManageMode();
      expect(service.addFittingModeState).toBe('testState');
      expect(service.manageModeState).toBe('testState');
      expect(localStorage.getItem(GlobalConstants.MANAGE_MODE_SYSTEM_STATE)).toBe('testState');
    });
  
    it('should update state properties and local storage correctly on fromManageModeToAddFittingMode call', () => {
      localStorage.setItem(GlobalConstants.MANAGE_MODE_SYSTEM_STATE, 'testState');
      service.fromManageModeToAddFittingMode();
      expect(service.manageModeState).toBe('testState');
      expect(service.addFittingModeState).toBe('testState');
      expect(localStorage.getItem(GlobalConstants.ADD_FITTING_SYSTEM_STATE)).toBe('testState');
    });
  });