/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { IAddFittingPanelFrameFacade } from '@hcworkspace/sysque/toolbelt/data-access';
import { Store } from '@ngrx/store';
import { Injectable } from '@angular/core';
import { selectCategories, selectFittings, selectSystemInfo } from '../tool-belt.selector';
import { Observable, of } from 'rxjs';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';
import { InitializeSystemInfo, sendPopupRoutingAction } from '../toolbelt.actions';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { BackendService } from '../../../../../utils/src/lib/sysque-backend/backend.service';
import { SystemStateManager } from '../../../../../utils/src/lib/system-state-manager.service';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { TooltipItemInfo } from '../../../../../utils/src/lib/common-helper//tooltip-item-info';
import { TooltipItem } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tooltip-item';
import { GlobalConstants } from '../../constants/global-constants';
import { PastedItemsInfo } from '../../models/pasted-items-info';

@Injectable({ providedIn: 'root' })
export class AddFittingPanelFrameFacade implements IAddFittingPanelFrameFacade {
  constructor(
    private store: Store,
    private localStorageService: LocalStorageService,
    private backendService: BackendService,
    private stateManager: SystemStateManager
  ) {}

  public getDockedState(): SysqueElectricalState {
    return this.stateManager.getDockedModeState();
  }

  public getAddFittingState(): SysqueElectricalState {
    return this.stateManager.getAddFittingModeState();
  }

  public notifyGetFittingsListAction(systemName: string, categoryName: string): Item[] {
    const result = this.backendService.messageHandler.sendRequest('GetFittingsBySystemNameAndCategory', [
      systemName,
      categoryName,
    ]);
    return result as Item[];
  }

  public notifyGetCategoryListAction(systemName: string): Observable<TabDescription[]> {
    if (!systemName) {
      return;
    }
    const result = this.backendService.messageHandler.sendRequest('GetCategories', [systemName]);
    return of(result as TabDescription[]);
  }

  public selectCategories(): Observable<TabDescription[]> {
    return this.store.select(selectCategories);
  }

  public updateLocalStorage(key: string, value: any) {
    this.localStorageService.updateStorage(key, value);
  }

  public sendPopupRoutingAction(route: string, width: number, height: number) {
    this.store.dispatch(sendPopupRoutingAction({ route, width: width, height: height }));
  }

  public selectFitting(): Observable<Item[]> {
    return this.store.select(selectFittings);
  }

  public saveChanges(actionName: string): void {
    this.stateManager.saveChanges(actionName);
  }

  public resetFittingModeState() {
    this.stateManager.resetFittingMode();
  }

  public resetManageState() {
    this.stateManager.resetManageMode();
  }

  public resetDockedState() {
    this.stateManager.getDockedModeState();
  }

  public updateSystemList() {
    const addFittingState = this.getAddFittingState();
    this.store.dispatch(InitializeSystemInfo());
    this.store.select(selectSystemInfo).subscribe((data) => {
      addFittingState.systemList = data;
    });

    this.stateManager.setAddFittingState(addFittingState);
  }

  public getFittings(systemName: string, categoryName: string): Item[] {
    return this.backendService.messageHandler.sendRequest(GlobalConstants.GetFittingsBySystemNameAndCategory, [
      systemName,
      categoryName,
    ]);
  }

  public selectSystems(): Observable<SystemInfo[]> {
    const state = this.stateManager.getAddFittingModeState();
    return of(state.systemList);
  }

  public getTooltipItemInfo(item: Item, category: string): TooltipItem[] {
    return new TooltipItemInfo().getTooltipItemInfo(item, category);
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
