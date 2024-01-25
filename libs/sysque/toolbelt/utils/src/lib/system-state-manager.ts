import { Inject } from '@angular/core';
import { GlobalConstants } from '../../../../toolbelt/feature/src/lib/constants/global-constants';
import { BehaviorSubject } from 'rxjs';
import { SysqueElectricalState } from '@hcworkspace/sysque/toolbelt/feature';
Inject({ providedIn: 'root' });
export class SystemStateManager {
  addFittingFlowTrigger: BehaviorSubject<string> = new BehaviorSubject<string>('');
  dockedModeState!: SysqueElectricalState;
  addFittingModeState!: SysqueElectricalState;
  manageModeState!: SysqueElectricalState;

  saveChanges(workflowKey: string) {
    switch (workflowKey) {
      case GlobalConstants.Docked2Fitting:
        this.fromDockedModeToAddFittingMode();
        break;

      case GlobalConstants.Fitting2Docked:
        this.fromAddFittingModeToDockedMode();
        break;

      case GlobalConstants.Fitting2Manage:
        this.fromAddFittingModeToManageMode();
        break;

      case GlobalConstants.Manage2Fitting:
        this.fromManageModeToAddFittingMode();
        break;

      default:
        return;
    }
  }

  fromDockedModeToAddFittingMode() {
    const state = localStorage.getItem(GlobalConstants.DOCKED_SYSTEM_STATE)??null;
    this.dockedModeState = state && JSON.parse(state) ;
    this.addFittingModeState = this.dockedModeState;
    localStorage.setItem(GlobalConstants.ADD_FITTING_SYSTEM_STATE, JSON.stringify(this.addFittingModeState));
    this.addFittingFlowTrigger.next(GlobalConstants.ADD_FITTING_SYSTEM_STATE);
  }

  fromAddFittingModeToDockedMode() {
    const state = localStorage.getItem(GlobalConstants.ADD_FITTING_SYSTEM_STATE)??null;
    this.addFittingModeState = state && JSON.parse(state) ;
    this.dockedModeState = this.addFittingModeState;
    localStorage.setItem(GlobalConstants.DOCKED_SYSTEM_STATE, JSON.stringify(this.dockedModeState));
    this.addFittingFlowTrigger.next(GlobalConstants.DOCKED_SYSTEM_STATE);
  }

  fromAddFittingModeToManageMode() {
    const state = localStorage.getItem(GlobalConstants.ADD_FITTING_SYSTEM_STATE) ?? null;
    this.addFittingModeState = state && JSON.parse(state) ;
    this.manageModeState = this.addFittingModeState;
    localStorage.setItem(GlobalConstants.MANAGE_MODE_SYSTEM_STATE, JSON.stringify(this.manageModeState));
    this.addFittingFlowTrigger.next(GlobalConstants.MANAGE_MODE_SYSTEM_STATE);
  }

  fromManageModeToAddFittingMode() {
    const state = localStorage.getItem(GlobalConstants.MANAGE_MODE_SYSTEM_STATE) ?? null;
    this.manageModeState = state && JSON.parse(state) ;
    this.addFittingModeState = this.manageModeState;
    localStorage.setItem(GlobalConstants.ADD_FITTING_SYSTEM_STATE,JSON.stringify(this.addFittingModeState));
    this.addFittingFlowTrigger.next(GlobalConstants.ADD_FITTING_SYSTEM_STATE);
  }

  resetFittingMode() {
    localStorage.setItem(GlobalConstants.ADD_FITTING_SYSTEM_STATE, JSON.stringify(new SysqueElectricalState()));
    this.resetManageMode();
  }
  
  resetManageMode() {
    localStorage.setItem(GlobalConstants.MANAGE_MODE_SYSTEM_STATE, JSON.stringify(new SysqueElectricalState()));
  }

  getDockedModeState() {
    const state = localStorage.getItem(GlobalConstants.DOCKED_SYSTEM_STATE) ?? null;
    this.dockedModeState = state && JSON.parse(state) ;
    return this.dockedModeState;
  }

  getAddFittingModeState() {
    const state = localStorage.getItem(GlobalConstants.ADD_FITTING_SYSTEM_STATE) ?? null;
    this.addFittingModeState = state && JSON.parse(state) ;
    return this.addFittingModeState;
  }

  getManageModeState() {
    const state = localStorage.getItem(GlobalConstants.MANAGE_MODE_SYSTEM_STATE) ?? null;
    this.manageModeState = state && JSON.parse(state) ;
    return this.manageModeState;
  }
}