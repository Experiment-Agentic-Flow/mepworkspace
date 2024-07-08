/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Observable, from } from 'rxjs';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { Store } from '@ngrx/store';
import { UpdateSystemInfoSuccess } from '../toolbelt.actions';
import { selectSystemInfo } from '../tool-belt.selector';
import { BackendService } from '../../../../../utils/src';
import { SystemOptionsReturnCodes } from '../../sysque-system-category-options/sysque-system-category-options.component';
import { SystemInfo } from '../../../../../data-access/src/lib/domain/system-info';
import { IDeleteSystemCategoryFacade } from 'libs/sysque/toolbelt/data-access/src/lib/domain/facades-models/delete-system-category-facade-interface';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { GlobalConstants } from '../../constants/global-constants';
import { CategoryOptionsReturnCodes } from '../../models/category-options-return-codes';

@Injectable({
  providedIn: 'root',
})
export class DeleteSystemCategoryFacade implements IDeleteSystemCategoryFacade {
  constructor(
    private localStorageService: LocalStorageService,
    public store: Store,
    public backendService: BackendService
  ) {}

  public removeSystem(nameOfRequest: string, systemName: string): Observable<SystemOptionsReturnCodes> {
    return from<Promise<SystemOptionsReturnCodes>>(
      this.backendService.messageHandler.sendRequestAsync(nameOfRequest, [systemName])
    );
  }

  public deleteCategory(requestName: string, categoryName: string, systemName: string): Observable<CategoryOptionsReturnCodes> {
    return from<Promise<CategoryOptionsReturnCodes>>(this.backendService.messageHandler.sendRequestAsync(requestName, [categoryName, systemName]));
  }

  public closeWindow(): Observable<void> {
    return from<Promise<void>>(this.backendService.messageHandler.sendRequestAsync('OnCloseWindow'));
  }

  public windowResize(height: number): Observable<void> {
    return from<Promise<void>>(this.backendService.messageHandler.sendRequestAsync('ChangeHeight', [height]));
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
    return this.localStorageService.getStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY) as SysqueElectricalState;
  }
}
