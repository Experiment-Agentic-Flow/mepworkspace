/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ISystemPanelFrameFacade } from '../../../../../data-access/src/lib/domain/facades-models/system-panel-frame-facade-interface';
import { Store } from '@ngrx/store';
import { Injectable } from '@angular/core';
import {
  selectCategories,
  selectFittings,
  selectSystemInfo,
  selectDockableCircuitList,
  selectDockablePanelList,
  selectDockableProjectList,
  selectDockableVariables,
  selectHangerNeeded,
  selectIsClearance,
  selectSystemType,
  selectDockableWireSpecList,
} from '../tool-belt.selector';
import { Observable } from 'rxjs';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';
import {
  InitializePanelList,
  getCategoryListAction,
  getDockableCircuitList,
  getFittingsListAction,
  checkPanelSystem,
  initializeProjectList,
  initializeWireFillList,
  sendPopupRoutingAction,
  updateIsClearance,
  updateIsHangerNeeded,
  InitializeSystemInfo,
  GetHangerAndClearanceValues,
  GetConfigurationLocation,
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
import { PastedItemsInfo } from '../../models/pasted-items-info';

@Injectable({ providedIn: 'root' })
export class SystemPanelFrameFacade implements ISystemPanelFrameFacade {
  constructor(
    private store: Store,
    private localStorageService: LocalStorageService,
    private stateManager: SystemStateManager,
    private backendService: BackendService
  ) {}

  public getWireFillList(projectName: string, categoryName: string): void {
    this.store.dispatch(initializeWireFillList({ projectName, categoryName }));
  }

  public getConfigurationLocation(): void {
    this.store.dispatch(GetConfigurationLocation());
  }

  public selectWireFillList(): Observable<string[]> {
    return this.store.select(selectDockableWireSpecList);
  }

  public selectProjectList(): Observable<string[]> {
    return this.store.select(selectDockableProjectList);
  }

  public getLocalStorage(key: string) {
    return this.localStorageService.getStorage(key);
  }

  public getProjectList() {
    this.store.dispatch(initializeProjectList());
  }

  public selectDockablePanelList(): Observable<PanelDetails[]> {
    return this.store.select(selectDockablePanelList);
  }

  public notifyGetDockablePanelListAction(): void {
    this.store.dispatch(InitializePanelList());
  }

  public checkPanelType(systemName: string): void {
    this.store.dispatch(checkPanelSystem({ systemName: systemName }));
  }

  public selectPanelType(): Observable<BooleanObject> {
    return this.store.select(selectSystemType);
  }

  public getCircuitList(projectName: string, panelName: string): void {
    this.store.dispatch(getDockableCircuitList({ projectName, panelName }));
  }

  public selectCircuitList(): Observable<string[]> {
    return this.store.select(selectDockableCircuitList);
  }

  public getHangerAndClearanceValues(systemName: string): void {
    this.store.dispatch(GetHangerAndClearanceValues({ systemName: systemName }));
  }

  public selectHangerAndClearanceValues(): Observable<boolean[]> {
    return this.store.select(selectDockableVariables);
  }

  public updateHangerNeeded(systemName: string, isChecked: boolean): void {
    this.store.dispatch(updateIsHangerNeeded({ systemName, isChecked }));
  }

  public selectHangerNeeded(): Observable<BooleanObject> {
    return this.store.select(selectHangerNeeded);
  }

  public updateClearance(systemName: string, isChecked: boolean): void {
    this.store.dispatch(updateIsClearance({ systemName, isChecked }));
  }

  public selectClearance(): Observable<BooleanObject> {
    return this.store.select(selectIsClearance);
  }

  public getAddFittingState(): SysqueElectricalState {
    return this.stateManager.getAddFittingModeState();
  }

  public getDockedState(): SysqueElectricalState {
    return this.stateManager.getDockedModeState();
  }

  public notifyGetFittingsListAction(system: string, value: any): void {
    this.store.dispatch(getFittingsListAction({ systemName: system, category: value }));
  }

  public notifyGetCategoryListAction(systemName: string): void {
    this.store.dispatch(getCategoryListAction({ systemName: systemName }));
  }

  public selectCategories(): Observable<TabDescription[]> {
    return this.store.select(selectCategories);
  }

  public updateLocalStorage(key: string, value: any): void {
    this.localStorageService.updateDispatchLocalStorage(key, value);
  }

  public sendPopupRoutingAction(route: string, width: number, height: number): void {
    this.store.dispatch(sendPopupRoutingAction({ route, width: width, height: height }));
  }

  public selectFitting(): Observable<Item[]> {
    return this.store.select(selectFittings);
  }

  public selectSystems(): Observable<SystemInfo[]> {
    const systemList$ = this.store.select(selectSystemInfo);
    systemList$.subscribe((data) => {
      const state = this.stateManager.getDockedModeState();
      state.systemList = data;
      this.stateManager.setDockedState(state);
    });
    return systemList$;
  }

  public getTooltipItemInfo(item: Item, category: string): TooltipItem[] {
    return new TooltipItemInfo().getTooltipItemInfo(item, category);
  }

  public getFittings(systemName: string, categoryName: string): Item[] {
    return this.backendService.messageHandler.sendRequest(GlobalConstants.GetFittingsBySystemNameAndCategory, [
      systemName,
      categoryName,
    ]);
  }

  public downloadUnreferencedFamilies(systemName: string): boolean {
    return this.backendService.downloadUnreferencedFamilies(systemName);
  }

  public checkIfUnreferencedFamilies(systemName: string): DownloadFamiliesReturnCodes {
    return this.backendService.checkIfUnreferencedFamilies(systemName);
  }

  public updateSystemList(): void {
    this.store.dispatch(InitializeSystemInfo());
  }

  public applyPanelDataLogic(panelData: SelectedPanelDataItem, isWireFillSpec: boolean): void {
    return this.backendService.messageHandler.sendRequest(GlobalConstants.ApplyPanelDataLogic, [
      panelData,
      isWireFillSpec,
    ]);
  }

  public getLocalStorageUpdateForCopiedItems(): Item[] {
    return this.localStorageService.getStorage(GlobalConstants.SrcCopiedItems);
  }

  public getReplaceItemsUpdate(): PastedItemsInfo[] {
    return this.localStorageService.getStorage(GlobalConstants.ReplaceItemsUpdate);
  }

  public executePasteItemsAction(replaceItems: PastedItemsInfo[]): void {
    this.backendService.messageHandler.sendRequest(GlobalConstants.LogicToExecuteForPasteItems, [replaceItems]);
  }

  public checkIfClearanceTypeMatchForBothSystems(srcSystem: string, destSystem: string): boolean {
    return this.backendService.messageHandler.sendRequest(GlobalConstants.CheckIfClearanceTypeMatchForBothSystems, [
      srcSystem,
      destSystem,
    ]);
  }

  public checkForDuplicateItems(items: PastedItemsInfo[]): PastedItemsInfo[] {
    return this.backendService.messageHandler.sendRequest(GlobalConstants.CheckForDuplicateItems, [items]);
  }
}
