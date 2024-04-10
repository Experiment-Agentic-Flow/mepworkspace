/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { IManageModePanelFrameFacade } from '@hcworkspace/sysque/toolbelt/data-access';
import { Store } from '@ngrx/store';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';
import { InitializeSystemInfo, sendPopupRoutingAction } from '../toolbelt.actions';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { BackendService } from '../../../../../utils/src/lib/sysque-backend/backend.service';
import { SystemStateManager } from '../../../../../utils/src/lib/system-state-manager.service';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { selectSystemInfo } from '../tool-belt.selector';
import { TooltipItem } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tooltip-item';
import { TooltipItemInfo } from '../../../../../utils/src/lib/common-helper/tooltip-item-info';
import { GlobalConstants } from '../../constants/global-constants';
import { PastedItemsInfo } from '../../models/pasted-items-info';

@Injectable({ providedIn: 'root' })
export class ManageModePanelFrameFacade implements IManageModePanelFrameFacade {
  constructor(
    private store: Store,
    public localStorageService: LocalStorageService,
    private backendService: BackendService,
    private stateManager: SystemStateManager
  ) {}

  LogicToExecuteForCopyCategory(isReplace: boolean): void {
    this.backendService.messageHandler.sendRequest(GlobalConstants.LogicToExecuteForCopyCategory, [isReplace]);
  }

  CheckForDuplicateItemsInDestForCopyCategory(items: PastedItemsInfo[]): boolean {
    return this.backendService.messageHandler.sendRequest(GlobalConstants.CheckForDuplicateItemsInDestForCopyCategory, [items]);
  }

  getLocalStorageForDuplicateKeyStatus(): boolean {
    return this.localStorageService.getStorage(GlobalConstants.CanExecutePasteLogic);
  }

  getLocalStorageForHangerSetUpStatus(): boolean {
    return this.localStorageService.getStorage(GlobalConstants.CopyCategoryIsHangerSetUp);
  }

  executePasteItemsAction(replaceItems: PastedItemsInfo[]): void {
    this.backendService.messageHandler.sendRequest(GlobalConstants.LogicToExecuteForPasteItems, [replaceItems]);
  }

  CheckIfClearanceTypeMatchForBothSystems(srcSystem: string, destSystem: string): boolean {
    return this.backendService.messageHandler.sendRequest(GlobalConstants.CheckIfClearanceTypeMatchForBothSystems, [
      srcSystem,
      destSystem,
    ]);
  }

  checkForDuplicateItemsInDestination(items: PastedItemsInfo[]): PastedItemsInfo[] {
    return this.backendService.messageHandler.sendRequest(GlobalConstants.CheckForDuplicateItems, [items]);
  }

  getReplaceItemsUpdate(): PastedItemsInfo[] {
    return this.localStorageService.getStorage(GlobalConstants.ReplaceItemsUpdate);
  }

  getLocalStorageUpdateForCopiedItems(): Item[] {
    return this.localStorageService.getStorage(GlobalConstants.SrcCopiedItems);
  }

  selectSystemsForDestination(): Observable<SystemInfo[]> {
    return this.stateManager.selectSystemsForDestination();
  }

  selectSystemsForSource(): Observable<SystemInfo[]> {
    return this.stateManager.selectSystemsForSource();
  }

  selectFittingForDestination(): Observable<Item[]> {
    return this.stateManager.selectFittingForDestination();
  }

  selectFittingForSource(): Observable<Item[]> {
    return this.stateManager.selectFittingForSource();
  }

  selectCategoriesForSourceSystem(): Observable<TabDescription[]> {
    return this.stateManager.selectCategoriesForSource();
  }

  selectCategoriesForDestinationSystem(): Observable<TabDescription[]> {
    return this.stateManager.selectCategoriesForDestination();
  }

  getManageModeSourceState(): SysqueElectricalState {
    return this.stateManager.getManageModeSourceState();
  }

  getManageModeDestinationState(): SysqueElectricalState {
    return this.stateManager.getManageModeDestinationState();
  }

  getDockedState(): SysqueElectricalState {
    return this.stateManager.getDockedModeState();
  }

  getAddFittingState(): SysqueElectricalState {
    return this.stateManager.getAddFittingModeState();
  }

  notifyGetFittingsListAction(systemName: string, categoryName: string): Item[] {
    const result = this.backendService.messageHandler.sendRequest(GlobalConstants.GetFittingsBySystemNameAndCategory, [
      systemName,
      categoryName,
    ]);
    return result as Item[];
  }

  notifyGetCategoryListAction(systemName: string) {
    if (!systemName) {
      return;
    }
    const result = this.backendService.messageHandler.sendRequest(GlobalConstants.GetCategories, [systemName]);
    return of(result as TabDescription[]);
  }

  updateLocalStorage(key: string, value: any) {
    this.localStorageService.updateDispatchLocalStorage(key, value);
  }

  sendPopupRoutingAction(route: string, width: number, height: number) {
    this.store.dispatch(sendPopupRoutingAction({ route, width: width, height: height }));
  }

  saveChanges(actionName: string): void {
    this.stateManager.saveChanges(actionName);
  }

  resetFittingModeState() {
    this.stateManager.resetFittingMode();
  }

  resetManageState() {
    this.stateManager.resetManageMode();
  }

  resetDockedState() {
    this.stateManager.getDockedModeState();
  }

  updateSystemList() {
    const manageModeSourceState = this.getManageModeSourceState();
    const manageModeDestinationState = this.getManageModeDestinationState();
    this.store.dispatch(InitializeSystemInfo());

    this.store.select(selectSystemInfo).subscribe((data) => {
      manageModeSourceState.systemList = data;
      manageModeDestinationState.systemList = data;
    });
    this.stateManager.setManageModeSourceState(manageModeSourceState);
    this.stateManager.setManageModeDestinationState(manageModeDestinationState);
  }

  getFittings(systemName: string, categoryName: string): Item[] {
    return this.backendService.messageHandler.sendRequest(GlobalConstants.GetFittingsBySystemNameAndCategory, [
      systemName,
      categoryName,
    ]);
  }

  selectSystems(): Observable<SystemInfo[]> {
    const state = this.stateManager.getAddFittingModeState();
    return of(state.systemList);
  }

  getTooltipItemInfo(item: Item, category: string): TooltipItem[] {
    return new TooltipItemInfo().getTooltipItemInfo(item, category);
  }

  getLocalStorageUpdate(): Observable<string> {
    return this.localStorageService.localStorageUpdate$;
  }
}
