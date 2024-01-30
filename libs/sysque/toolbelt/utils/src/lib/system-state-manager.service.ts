import { Inject } from '@angular/core';
import { GlobalConstants } from '../../../../toolbelt/feature/src/lib/constants/global-constants';
import { BehaviorSubject } from 'rxjs';
Inject({ providedIn: 'root' });
export class SystemStateManager {
  addFittingFlowTrigger: BehaviorSubject<string> = new BehaviorSubject<string>('');
  dockedModeState: any;
  addFittingModeState: any;
  manageModeState: any;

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
    this.dockedModeState = localStorage.getItem(GlobalConstants.DOCKED_SYSTEM_STATE);
    this.addFittingModeState = this.dockedModeState;
    localStorage.setItem(GlobalConstants.ADD_FITTING_SYSTEM_STATE, this.addFittingModeState);
    this.addFittingFlowTrigger.next(GlobalConstants.ADD_FITTING_SYSTEM_STATE);
  }

  fromAddFittingModeToDockedMode() {
    this.addFittingModeState = localStorage.getItem(GlobalConstants.ADD_FITTING_SYSTEM_STATE);
    this.dockedModeState = this.addFittingModeState;
    localStorage.setItem(GlobalConstants.DOCKED_SYSTEM_STATE, this.dockedModeState);
    this.addFittingFlowTrigger.next(GlobalConstants.DOCKED_SYSTEM_STATE);
  }

  fromAddFittingModeToManageMode() {
    this.addFittingModeState = localStorage.getItem(GlobalConstants.ADD_FITTING_SYSTEM_STATE);
    this.manageModeState = this.addFittingModeState;
    localStorage.setItem(GlobalConstants.MANAGE_MODE_SYSTEM_STATE, this.manageModeState);
    this.addFittingFlowTrigger.next(GlobalConstants.MANAGE_MODE_SYSTEM_STATE);
  }

  fromManageModeToAddFittingMode() {
    this.manageModeState = localStorage.getItem(GlobalConstants.MANAGE_MODE_SYSTEM_STATE);
    this.addFittingModeState = this.manageModeState;
    localStorage.setItem(GlobalConstants.ADD_FITTING_SYSTEM_STATE, this.addFittingModeState);
    this.addFittingFlowTrigger.next(GlobalConstants.ADD_FITTING_SYSTEM_STATE);
  }
}
