/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { ISystemCategoryOptionsFacade } from '../../../../../data-access/src/lib/domain/facades-models/sysque-system-category-options-facade-interface';
import { Observable, from, of } from 'rxjs';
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

@Injectable({
  providedIn: 'root',
})
export class SystemCategoryOptionsFacade implements ISystemCategoryOptionsFacade {
  constructor(
    private localStorageService: LocalStorageService,
    public store: Store,
    public backendService: BackendService
  ) {}

  public requestSystemOptions(
    nameOfRequest: string,
    systemName: string,
    selectedSystemOrCategory: string,
    oldSystemName?: string
  ): Observable<SystemOptionsReturnCodes> {
    let result: Observable<SystemOptionsReturnCodes>;
    switch (nameOfRequest) {
      case GlobalConstants.OnCreateSystemDialogClick:
        result = from<Promise<SystemOptionsReturnCodes>>(
          this.backendService.messageHandler.sendRequestAsync(nameOfRequest, [systemName, selectedSystemOrCategory])
        );
        break;
      case GlobalConstants.OnRenameSystemDialogClick:
        result = from<Promise<SystemOptionsReturnCodes>>(
          this.backendService.messageHandler.sendRequestAsync(nameOfRequest, [
            systemName,
            oldSystemName,
            selectedSystemOrCategory,
          ])
        );
        break;
      case GlobalConstants.DuplicateSystemRequestName:
        result = from<Promise<SystemOptionsReturnCodes>>(
          this.backendService.messageHandler.sendRequestAsync(nameOfRequest, [systemName, selectedSystemOrCategory])
        );
        break;
    }

    return result;
  }

  public requestCategoryOptions(
    requestName: string,
    newCategoryName: string,
    systemName: string,
    oldCategoryName?: string
  ): Observable<CategoryOptionsReturnCodes> {
    return requestName === GlobalConstants.CreateCategoryRequestName
      ? from<Promise<CategoryOptionsReturnCodes>>(
          this.backendService.messageHandler.sendRequestAsync(requestName, [newCategoryName, systemName])
        )
      : from<Promise<CategoryOptionsReturnCodes>>(
          this.backendService.messageHandler.sendRequestAsync(requestName, [
            newCategoryName,
            systemName,
            oldCategoryName,
          ])
        );
  }

  public closeWindow(): void {
    this.backendService.messageHandler.sendRequestAsync(GlobalConstants.OnCloseWindow);
  }

  public windowResize(height: number): void {
    this.backendService.messageHandler.sendRequestAsync(GlobalConstants.ChangeHeight, [height]);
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
    return this.localStorageService.getStorage(scope) as SysqueElectricalState;
  }
}
