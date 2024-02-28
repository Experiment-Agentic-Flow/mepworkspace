import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { Item } from '../item';
import { TabDescription } from '../tab-description';
import { SystemInfo } from '../system-info';
import { BooleanObject, SysqueElectricalState } from '@hcworkspace/sysque/toolbelt/feature';
import { TooltipItem } from '../tooltip-item';
import { CopyPasteFittingStatusInfo } from 'libs/sysque/toolbelt/feature/src/lib/models/copy-paste-fitting-info';
import { PasteFittingInfo } from 'libs/sysque/toolbelt/feature/src/lib/models/paste-fitting-info';

export interface IManageModePanelFrameFacade {

  selectSystemsForDestination(): Observable<SystemInfo[]>;
  selectSystemsForSource(): Observable<SystemInfo[]>;
  selectFittingForDestination(): Observable<Item[]>;
  selectFittingForSource(): Observable<Item[]>;

  getDockedState(): SysqueElectricalState;

  selectSystems(): Observable<SystemInfo[]>;
  updateSystemList(): void;

  getAddFittingState(): SysqueElectricalState;

  getManageModeSourceState(): SysqueElectricalState;

  getManageModeDestinationState(): SysqueElectricalState;

  selectCategoriesForSourceSystem(): Observable<TabDescription[]>;

  selectCategoriesForDestinationSystem(): Observable<TabDescription[]>;

  notifyGetFittingsListAction(system: string, value: string): Item[];

  notifyGetCategoryListAction(systemName: string): Observable<TabDescription[]>;

  updateLocalStorage(key: string, value: any): any;

  sendPopupRoutingAction(route: string, width: number, height: number): any;

  saveChanges(Fitting2Manage: string): void;

  resetFittingModeState(): void;

  resetManageState(): void;

  resetDockedState(): void;

  getTooltipItemInfo(fittingItem: Item): TooltipItem[];

  getFittings(systemName: string, categoryName: string): Item[];

  getLocalStorageUpdate(): Observable<string>;
  getLocalStorageUpdateForcopiedFitting(): Item[];

  getreplaceFittingUpdate():CopyPasteFittingStatusInfo[];
  
  executePasteFittingAction(replaceFitting:CopyPasteFittingStatusInfo[]): void;
  checkClearanceType(srcSystem:string, destSystem:string): boolean;
  checkIfAlreadyExistsInDestination(fitting: PasteFittingInfo): CopyPasteFittingStatusInfo[];
}

export const MANAGE_MODE_PANEL_FRAME_FACADE_TOKEN = new InjectionToken<IManageModePanelFrameFacade>(
  'MANAGE_MODE_PANEL_FRAME_FACADE_TOKEN'
);
