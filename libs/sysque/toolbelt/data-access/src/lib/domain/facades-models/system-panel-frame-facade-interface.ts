/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { Item } from '../item';
import { TabDescription } from '../tab-description';
import { SystemInfo } from '../system-info';
import { BooleanObject, SysqueElectricalState } from '@hcworkspace/sysque/toolbelt/feature';
import { TooltipItem } from '../tooltip-item';
import { PanelDetails } from 'libs/sysque/toolbelt/feature/src/lib/models/panel-detail';
import { DownloadFamiliesReturnCodes } from 'libs/sysque/toolbelt/feature/src/lib/models/download-families-return-codes';
import { SelectedPanelDataItem } from 'libs/sysque/toolbelt/feature/src/lib/models/selected-panel-data-item';
import { PastedItemsInfo } from '../../../../../feature/src/lib/models/pasted-items-info';

export interface ISystemPanelFrameFacade {
  getAddFittingState(): SysqueElectricalState;

  getDockedState(): SysqueElectricalState;

  notifyGetFittingsListAction(system: string, value: any): unknown;

  notifyGetCategoryListAction(systemName: string): void;

  selectCategories(): Observable<TabDescription[]>;

  updateLocalStorage(key: string, value: any): any;

  sendPopupRoutingAction(route: string, width: number, height: number): any;

  selectFitting(): Observable<Item[]>;

  selectSystems(): Observable<SystemInfo[]>;

  getTooltipItemInfo(item: Item, category: string): TooltipItem[];

  selectDockablePanelList(): Observable<PanelDetails[]>;

  notifyGetDockablePanelListAction(): void;

  checkPanelType(systemName: string): void;

  selectPanelType(): Observable<BooleanObject>;

  getCircuitList(projectName: string, panelName: string): void;

  selectCircuitList(): Observable<string[]>;

  getLocalStorage(key: string): any;

  getHangerAndClearanceValues(systemName: string): void;

  selectHangerAndClearanceValues(): Observable<boolean[]>;

  updateHangerNeeded(systemName: string, isChecked: boolean): void;

  selectHangerNeeded(): Observable<BooleanObject>;

  updateClearance(systemName: string, isChecked: boolean): void;

  selectClearance(): Observable<BooleanObject>;

  getProjectList(): void;

  selectProjectList(): Observable<string[]>;

  getWireFillList(projectName: string, categoryName: string): void;

  selectWireFillList(): Observable<string[]>;

  updateSystemList(): void;

  getFittings(systemName: string, categoryName: string): Item[];

  downloadUnreferencedFamilies(systemName: string): boolean;

  checkIfUnreferencedFamilies(systemName: string): DownloadFamiliesReturnCodes;

  getConfigurationLocation(): void;

  applyPanelDataLogic(panelData: SelectedPanelDataItem, isWireFillSpec: boolean): void;

  getLocalStorageUpdateForCopiedItems(): Item[];

  getReplaceItemsUpdate(): PastedItemsInfo[];

  executePasteItemsAction(replaceItems: PastedItemsInfo[]): void;

  checkIfClearanceTypeMatchForBothSystems(srcSystem: string, destSystem: string): boolean;

  checkForDuplicateItems(items: PastedItemsInfo[]): PastedItemsInfo[];
}

export const SYSTEM_PANEL_FRAME_FACADE_TOKEN = new InjectionToken<ISystemPanelFrameFacade>(
  'SYSTEM_PANEL_FRAME_FACADE_TOKEN'
);
