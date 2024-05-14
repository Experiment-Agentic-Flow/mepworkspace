/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { IToolbeltFacade } from '@hcworkspace/sysque/toolbelt/data-access';
import { Store } from '@ngrx/store';
import { getProcessFittingStatus, sendPopupRoutingAction, updateOnlyFitting } from '../toolbelt.actions';
import { BackendService, LocalStorageService } from '../../../../../../../sysque/toolbelt/utils/src';
import { Observable } from 'rxjs';
import { selectOnlyFitting, selectProcessFittStatus } from '../tool-belt.selector';
import { BooleanObject } from '../../models/boolean-object';
import { GlobalConstants } from '../../constants/global-constants';

@Injectable({ providedIn: 'root' })
export class ToolbeltFacade implements IToolbeltFacade {
  constructor(
    public store: Store,
    public backendService: BackendService,
    private localStorageService: LocalStorageService
  ) {}

  updateLocalStorage(key: string, value: any) {
    this.localStorageService.updateStorage(key, value);
  }

  getLocalStorage(key: string) {
    return this.localStorageService.getStorage(key);
  }

  sendPopupRoutingWpfDialogs(itemName: string, selectedSystemName: string): void {
    this.backendService.messageHandler.sendRequest(GlobalConstants.HandleWpfDialogs, [itemName, selectedSystemName]);
  }

  sendPopupRoutingAction(itemName: any, width: number, height: number): void {
    this.store.dispatch(sendPopupRoutingAction({ route: itemName, width: width, height: height }));
  }

  sendRequest(message: string) {
    return this.backendService.messageHandler.sendRequest(message);
  }

  showWindow() {
    this.backendService.onShowWindow();
  }

  getProcessStatus() {
    this.store.dispatch(getProcessFittingStatus());
  }

  selectProcessFitting(): Observable<BooleanObject> {
    return this.store.select(selectProcessFittStatus) as Observable<BooleanObject>;
  }

  updateOnlyFitting(categoryName: string, isChecked: boolean): void {
    if (categoryName && categoryName != '' && isChecked != undefined) {
      this.store.dispatch(updateOnlyFitting({ categoryName, isChecked }));
    }
  }
  selectOnlyUpdatedFitting(): Observable<BooleanObject> {
    return this.store.select(selectOnlyFitting);
  }
}
