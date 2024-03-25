/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ISystemPanelFrameFacade } from '../../../../../data-access/src/lib/domain/facades-models/system-panel-frame-facade-interface';
import { Store } from '@ngrx/store';
import { Injectable } from '@angular/core';
import {
  selectCategories, selectFittings, selectSystemInfo, selectDockableCircuitList, selectDockablePanelList, selectDockableProjectList, selectDockableVariables,
  selectHangerNeeded, selectIsClearance, selectSystemType, selectDockableWireSpecList
} from '../tool-belt.selector';
import { Observable } from 'rxjs';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';
import {
  InitializePanelList, getCategoryListAction, getDockableCircuitList, getFittingsListAction, checkPanelSystem, initializeProjectList, initializeWireFillList,
  sendPopupRoutingAction, updateIsClearance, updateIsHangerNeeded, InitializeSystemInfo, GetHangerAndClearanceValues, GetConfigurationLocation
} from '../toolbelt.actions';
import { LocalStorageService } from '../../../../../../toolbelt/utils/src/lib/local-storage/local-storage.service';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { SystemStateManager } from '../../../../../utils/src/lib/system-state-manager.service';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { TooltipItem } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tooltip-item';
import { TooltipItemInfo } from '../../../../../utils/src/lib/common-helper/tooltip-item-info';
import { PanelDetails } from '../../models/panel-detail';
import { BooleanObject } from '../../models/boolean-object';
import { BackendService } from '../../../../../utils/src/lib/sysque-backend/backend.service';
import { DownloadFamiliesReturnCodes } from '../../models/download-families-return-codes';
import { GlobalConstants } from '../../constants/global-constants';
import { SelectedPanelDataItem } from '../../models/selected-panel-data-item';

@Injectable({ providedIn: 'root' })
export class SystemPanelFrameFacade implements ISystemPanelFrameFacade {
  constructor(
    private store: Store,
    private localStorageService: LocalStorageService,
    private stateManager: SystemStateManager,
    private backendService: BackendService
  ) { }

  getWireFillList(projectName: string, categoryName:string): void {
    this.store.dispatch(initializeWireFillList({ projectName: projectName,categoryName: categoryName }));
  }

  getConfigurationLocation(): void {
    this.store.dispatch(GetConfigurationLocation());
  }

  selectWireFillList(): Observable<string[]> {
    return this.store.select(selectDockableWireSpecList);
  }

  selectProjectList(): Observable<string[]> {
    return this.store.select(selectDockableProjectList);
  }

  getLocalStorage(key: string) {
    return this.localStorageService.getStorage(key);
  }

  getProjectList(systemName: string) {
    this.store.dispatch(initializeProjectList({ systemName: systemName }));
  }

  selectDockablePanelList(): Observable<PanelDetails[]> {
    return this.store.select(selectDockablePanelList);
  }

  notifyGetDockablePanelListAction(): void {
    this.store.dispatch(InitializePanelList());
  }

  checkPanelType(systemName: string): void {
    this.store.dispatch(checkPanelSystem({ systemName: systemName }));
  }

  selectPanelType(): Observable<BooleanObject> {
    return this.store.select(selectSystemType);
  }

  getCircuitList(projectName: string, panelName: string): void {
    this.store.dispatch(getDockableCircuitList({ projectName: projectName, panelName: panelName }));
  }

  selectCircuitList(): Observable<string[]> {
    return this.store.select(selectDockableCircuitList);
  }

  getHangerAndClearanceValues(systemName: string): void {
    this.store.dispatch(GetHangerAndClearanceValues({ systemName: systemName }));
  }

  selectHangerAndClearanceValues(): Observable<boolean[]> {
    return this.store.select(selectDockableVariables);
  }

  updateHangerNeeded(systemName: string, isChecked: boolean): void {
    this.store.dispatch(updateIsHangerNeeded({ systemName: systemName, isChecked: isChecked }));
  }

  selectHangerNeeded(): Observable<BooleanObject> {
    return this.store.select(selectHangerNeeded);
  }

  updateClearance(systemName: string, isChecked: boolean): void {
    this.store.dispatch(updateIsClearance({ systemName: systemName, isChecked: isChecked }));
  }

  selectClearance(): Observable<BooleanObject> {
    return this.store.select(selectIsClearance);
  }

  getAddFittingState(): SysqueElectricalState {
    return this.stateManager.getAddFittingModeState();
  }

  getDockedState(): SysqueElectricalState {
    return this.stateManager.getDockedModeState();
  }

  notifyGetFittingsListAction(system: string, value: any) {
    this.store.dispatch(getFittingsListAction({ systemName: system, category: value }));
  }

  notifyGetCategoryListAction(systemName: string) {
    this.store.dispatch(getCategoryListAction({ systemName: systemName }));
  }

  selectCategories(): Observable<TabDescription[]> {
    return this.store.select(selectCategories);
  }

  updateLocalStorage(key: string, value: any) {
    this.localStorageService.updateDispatchLocalStorage(key, value);
  }

  sendPopupRoutingAction(route: string, width: number, height: number) {
    this.store.dispatch(sendPopupRoutingAction({ route, width: width, height: height }));
  }

  selectFitting(): Observable<Item[]> {
    return this.store.select(selectFittings);
  }

  selectSystems(): Observable<SystemInfo[]> {
    const systemList$ = this.store.select(selectSystemInfo);
    systemList$.subscribe((data) => {
      const state = this.stateManager.getDockedModeState();
      state.systemList = data;
      this.stateManager.setDockedState(state);
    });
    return systemList$;
  }

  getTooltipItemInfo(item: Item, category: string): TooltipItem[] {
    return new TooltipItemInfo().getTooltipItemInfo(item, category);
  }

  getFittings(systemName: string, categoryName: string): Item[] {
    return this.backendService.messageHandler.sendRequest(GlobalConstants.GetFittingsBySystemNameAndCategory, [systemName, categoryName]);
  }

  downloadUnreferencedFamilies(systemName: string): boolean {
    return this.backendService.downloadUnreferencedFamilies(systemName);
  }

  checkIfUnreferencedFamilies(systemName: string): DownloadFamiliesReturnCodes {
    return this.backendService.checkIfUnreferencedFamilies(systemName);
  }

  updateSystemList() {
    this.store.dispatch(InitializeSystemInfo());
  }

  applyPanelDataLogic(panelData: SelectedPanelDataItem, isWireFillSpec:boolean): void {
    return this.backendService.messageHandler.sendRequest(GlobalConstants.ApplyPanelDataLogic, [panelData,isWireFillSpec]);
  }
}
