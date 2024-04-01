/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { ISystemCategoryOptionsFacade } from '../../../../../data-access/src/lib/domain/facades-models/sysque-system-category-options-facade-interface';
import { Observable, of } from 'rxjs';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { Store } from '@ngrx/store';
import { UpdateSystemInfoSuccess } from '../toolbelt.actions';
import { selectSystemInfo } from '../tool-belt.selector';
import { BackendService } from '../../../../../utils/src';
import { SystemOptionsReturnCodes } from '../../sysque-system-category-options/sysque-system-category-options.component';
import { SystemInfo } from '../../../../../data-access/src/lib/domain/system-info';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { CategoryOptionsReturnCodes } from '../../models/category-options-return-codes';

@Injectable({
  providedIn: 'root',
})
export class SystemCategoryOptionsFacade implements ISystemCategoryOptionsFacade {
  constructor(
    private localStorageService: LocalStorageService,
    public store: Store,
    public backendService: BackendService
  ) {}

  requestSystemOptions(
    nameOfRequest: string,
    systemName: string,
    selectedCategory: string,
    oldSystemName?: string
  ): Observable<SystemOptionsReturnCodes> {
    const result =
      nameOfRequest === 'OnCreateSystemDialogClick'
        ? this.backendService.messageHandler.sendRequest(nameOfRequest, [systemName, selectedCategory])
        : this.backendService.messageHandler.sendRequest(nameOfRequest, [systemName, oldSystemName, selectedCategory]);
    return of(result) as Observable<SystemOptionsReturnCodes>;
  }

  requestCategoryOptions(
    requestName: string,
    newCategoryName: string,
    systemName: string,
    oldCategoryName?: string
  ): CategoryOptionsReturnCodes {
    return requestName === 'CreateCategory'
      ? this.backendService.messageHandler.sendRequest(requestName, [newCategoryName, systemName])
      : this.backendService.messageHandler.sendRequest(requestName, [newCategoryName, systemName, oldCategoryName]);
  }

  closeWindow() {
    this.backendService.messageHandler.sendRequest('OnCloseWindow');
  }

  windowResize(height: number) {
    this.backendService.messageHandler.sendRequest('ChangeHeight', [height]);
  }

  updateSystemInfo(sytemName: string) {
    let systemInfo = [];
    this.store.select(selectSystemInfo).subscribe((data: SystemInfo[]) => {
      systemInfo = data;
    });

    systemInfo.push(sytemName);
    this.store.dispatch(UpdateSystemInfoSuccess({ systemInfo: systemInfo }));
  }

  getSystemState(): SysqueElectricalState {
    const scope = this.localStorageService.getStorage('scope');
    const state = this.localStorageService.getStorage(scope) as SysqueElectricalState;
    return state;
  }

  updateSystemState(state: SysqueElectricalState) {
    const scope = this.localStorageService.getStorage('scope');
    this.localStorageService.updateStorage(scope, state);
  }

  showWindow() {
    this.backendService.onShowWindow();
  }
}
