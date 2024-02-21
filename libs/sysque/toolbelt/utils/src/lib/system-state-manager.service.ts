import { Inject } from '@angular/core';
import { GlobalConstants } from '../../../feature/src/lib/constants/global-constants';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { SysqueElectricalState } from '../../../../toolbelt/feature/src/lib/models/sysque-electrical-state';
import { Item } from '../../../data-access/src/lib/domain/item';
import { SystemInfo } from '../../../data-access/src/lib/domain/system-info';
import { TabDescription } from '../../../data-access/src/lib/domain/tab-description';
Inject({ providedIn: 'root' });
export class SystemStateManager {
  stateChangeTrigger: BehaviorSubject<string> = new BehaviorSubject<string>('');
  dockedModeState!: SysqueElectricalState;
  addFittingModeState!: SysqueElectricalState;
  manageModeState!: SysqueElectricalState;
  manageModeDestinationState: SysqueElectricalState = new SysqueElectricalState();
  manageModeSourceState: SysqueElectricalState = new SysqueElectricalState();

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
        case GlobalConstants.DestManage2Docked:
          this.fromDestManageModeToDockMode();
          break;
      default:
        return;
    }
  }
  fromDestManageModeToDockMode() {
    debugger;
    const state = localStorage.getItem(GlobalConstants.MANAGE_MODE_DESTINATION_SYSTEM_STATE) ?? null;
    this.manageModeDestinationState = state && JSON.parse(state) ;
    this.dockedModeState = this.manageModeDestinationState;
    localStorage.setItem(GlobalConstants.DOCKED_SYSTEM_STATE,JSON.stringify(this.dockedModeState));
  //  this.getDockedModeState();
  }

  fromDockedModeToAddFittingMode() {
    const state = localStorage.getItem(GlobalConstants.DOCKED_SYSTEM_STATE)??null;
    this.resetFittingMode();
    this.dockedModeState = state && JSON.parse(state) ;
    this.addFittingModeState = this.dockedModeState;
    localStorage.setItem(GlobalConstants.ADD_FITTING_SYSTEM_STATE, JSON.stringify(this.addFittingModeState));
  }

  fromAddFittingModeToDockedMode() {
    const state = localStorage.getItem(GlobalConstants.ADD_FITTING_SYSTEM_STATE)??null;
    this.addFittingModeState = state && JSON.parse(state) ;
    this.dockedModeState = this.addFittingModeState;
    localStorage.setItem(GlobalConstants.DOCKED_SYSTEM_STATE, JSON.stringify(this.dockedModeState));
    this.resetFittingMode();
  }

  fromAddFittingModeToManageMode() {
    const state = localStorage.getItem(GlobalConstants.ADD_FITTING_SYSTEM_STATE) ?? null;
    this.addFittingModeState = state && JSON.parse(state) ;
    this.manageModeSourceState = this.addFittingModeState;
    this.manageModeDestinationState = this.addFittingModeState;
    localStorage.removeItem(GlobalConstants.MANAGE_MODE_SOURCE_SYSTEM_STATE)
    localStorage.removeItem(GlobalConstants.MANAGE_MODE_DESTINATION_SYSTEM_STATE)
    localStorage.setItem(GlobalConstants.MANAGE_MODE_SOURCE_SYSTEM_STATE, JSON.stringify(this.manageModeSourceState));
    localStorage.setItem(GlobalConstants.MANAGE_MODE_DESTINATION_SYSTEM_STATE, JSON.stringify(this.manageModeDestinationState));
  }

  fromManageModeToAddFittingMode() {
    const state = localStorage.getItem(GlobalConstants.MANAGE_MODE_SOURCE_SYSTEM_STATE) ?? null;
    this.manageModeSourceState = state && JSON.parse(state) ;
    this.addFittingModeState = this.manageModeSourceState;
    localStorage.setItem(GlobalConstants.ADD_FITTING_SYSTEM_STATE,JSON.stringify(this.addFittingModeState));
    this.resetManageMode();
  }

  resetFittingMode() {
    localStorage.setItem(GlobalConstants.ADD_FITTING_SYSTEM_STATE, JSON.stringify(new SysqueElectricalState()));
    this.resetManageMode();
  }
  
  resetManageMode() {
    localStorage.setItem(GlobalConstants.MANAGE_MODE_SOURCE_SYSTEM_STATE, JSON.stringify(new SysqueElectricalState()));
    localStorage.setItem(GlobalConstants.MANAGE_MODE_DESTINATION_SYSTEM_STATE, JSON.stringify(new SysqueElectricalState()));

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

  getManageModeDestinationState(): SysqueElectricalState {
    const state = localStorage.getItem(GlobalConstants.MANAGE_MODE_DESTINATION_SYSTEM_STATE) ?? null;
    this.manageModeDestinationState = state && JSON.parse(state) ;
    return this.manageModeDestinationState;
  }

  getManageModeSourceState(): SysqueElectricalState {
    const state = localStorage.getItem(GlobalConstants.MANAGE_MODE_SOURCE_SYSTEM_STATE) ?? null;
    this.manageModeSourceState = state && JSON.parse(state) ;
    return this.manageModeSourceState;
  }

  selectFittingForSource(): Observable<Item[]> {
    const state = localStorage.getItem(GlobalConstants.MANAGE_MODE_SOURCE_SYSTEM_STATE)??null;
    this.manageModeSourceState = state && JSON.parse(state) ;
    return of(this.manageModeSourceState?.fittingList);
    

  }
  selectFittingForDestination(): Observable<Item[]> {
       const state = localStorage.getItem(GlobalConstants.MANAGE_MODE_DESTINATION_SYSTEM_STATE)??null;
      this.manageModeDestinationState = state && JSON.parse(state) ; 
       return of(this.manageModeDestinationState?.fittingList);
      }

  selectSystemsForSource():Observable<SystemInfo[]> {
    const state =  localStorage.getItem(GlobalConstants.MANAGE_MODE_SOURCE_SYSTEM_STATE)??null;
    this.manageModeSourceState = state && JSON.parse(state) ;
    return of(this.manageModeSourceState?.systemList);  
  }

  selectSystemsForDestination(): Observable<SystemInfo[]> {
    const state =  localStorage.getItem(GlobalConstants.MANAGE_MODE_DESTINATION_SYSTEM_STATE)??null;
    this.manageModeDestinationState = state && JSON.parse(state) ;
    return of(this.manageModeDestinationState?.systemList);  
  }

  selectCategoriesForDestination(): Observable<TabDescription[]> {
    const state =  localStorage.getItem(GlobalConstants.MANAGE_MODE_DESTINATION_SYSTEM_STATE)??null;
    this.manageModeDestinationState = state && JSON.parse(state) ;
    return of(this.manageModeDestinationState?.categoryList);  
  }
  selectCategoriesForSource(): Observable<TabDescription[]> {
    const state =  localStorage.getItem(GlobalConstants.MANAGE_MODE_SOURCE_SYSTEM_STATE)??null;
    this.manageModeSourceState = state && JSON.parse(state) ;
    return of(this.manageModeSourceState?.categoryList);  
  }

  setDockedState(state: SysqueElectricalState) {
    localStorage.setItem(GlobalConstants.DOCKED_SYSTEM_STATE, JSON.stringify(state));
  }

  setAddFittingState(addFittingState: SysqueElectricalState) {
    localStorage.setItem(GlobalConstants.ADD_FITTING_SYSTEM_STATE, JSON.stringify(addFittingState));
  }

  setManageModeSourceState(manageModeState: SysqueElectricalState) {
    localStorage.setItem(GlobalConstants.MANAGE_MODE_SOURCE_SYSTEM_STATE, JSON.stringify(manageModeState));
  }

  setManageModeDestinationState(manageModeState: SysqueElectricalState) {
    localStorage.setItem(GlobalConstants.MANAGE_MODE_DESTINATION_SYSTEM_STATE, JSON.stringify(manageModeState));
  }
}