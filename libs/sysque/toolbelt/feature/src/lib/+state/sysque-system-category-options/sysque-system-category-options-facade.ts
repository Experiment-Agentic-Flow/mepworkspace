/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { ISystemCategoryOptionsFacade } from '../../../../../data-access/src/lib/domain/facades-models/sysque-system-category-options-facade-interface';
import { Observable, of, take } from 'rxjs';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { Store } from '@ngrx/store';
import { UpdateSystemInfoSuccess } from '../toolbelt.actions';
import { selectSystemInfo } from '../tool-belt.selector';
import { BackendService } from '../../../../../utils/src';
import { SystemOptionsReturnCodes } from '../../sysque-system-category-options/sysque-system-category-options.component';
import { SystemInfo } from '../../../../../data-access/src/lib/domain/system-info';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { CategoryOptionsReturnCodes } from '../../models/category-options-return-codes';
import { GlobalConstants } from '../../constants/global-constants';
import { SysQueStateService } from '../../../../../utils/src/lib/sysque-electrical-state/sysque-elecrical-state.service';

@Injectable({
  providedIn: 'root',
})
export class SystemCategoryOptionsFacade implements ISystemCategoryOptionsFacade {
  constructor(
    private localStorageService: LocalStorageService,
    public store: Store,
    public backendService: BackendService,
    private sysqueStateService: SysQueStateService
  ) {}

  public requestSystemOptions(
    requestName: string,
    systemName: string,
    selectedSystemOrCategory: string,
    oldSystemName?: string
  ): Observable<SystemOptionsReturnCodes> {
    let result: SystemOptionsReturnCodes;
    result =
      requestName === GlobalConstants.RenameSystemRequestName
        ? this.backendService.messageHandler.sendRequest(requestName, [
            systemName,
            oldSystemName,
            selectedSystemOrCategory,
          ])
        : this.backendService.messageHandler.sendRequest(requestName, [systemName, selectedSystemOrCategory]);
    return of(result);
  }

  public requestCategoryOptions(
    requestName: string,
    newCategoryName: string,
    systemName: string,
    oldCategoryName?: string
  ): CategoryOptionsReturnCodes {
    return requestName === GlobalConstants.CreateCategoryRequestName
      ? this.backendService.messageHandler.sendRequest(requestName, [newCategoryName, systemName])
      : this.backendService.messageHandler.sendRequest(requestName, [newCategoryName, systemName, oldCategoryName]);
  }

  public closeWindow(): void {
    this.backendService.messageHandler.sendRequest(GlobalConstants.OnCloseWindow);
  }

  public windowResize(height: number): void {
    this.backendService.messageHandler.sendRequest(GlobalConstants.ChangeHeight, [height]);
  }

  public updateSystemInfo(sytemName: string): void {
    let systemInfo = [];
    this.store.select(selectSystemInfo).subscribe((data: SystemInfo[]) => {
      systemInfo = data;
    });

    systemInfo.push(sytemName);
    this.store.dispatch(UpdateSystemInfoSuccess({ systemInfo: systemInfo }));
  }

  public getSystemState(): SysqueElectricalState {
    const scope = this.localStorageService.getStorage(GlobalConstants.SCOPE);
    if (scope === GlobalConstants.MANAGE_MODE_SOURCE_SYSTEM_STATE) {
      this.sysqueStateService.manageSrc$.pipe(take(1)).subscribe((state) => {
        return state;
      });
    } else {
      return this.localStorageService.getStorage(scope) as SysqueElectricalState;
    }
  }
}
