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
import { IRemoveSystemCategoryFacade } from 'libs/sysque/toolbelt/data-access/src/lib/domain/facades-models/remove-system-category-facade-interface';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';

@Injectable({
  providedIn: 'root',
})
export class RemoveSystemCategoryFacade implements IRemoveSystemCategoryFacade {
  constructor(
    private localStorageService: LocalStorageService,
    public store: Store,
    public backendService: BackendService
  ) {}

  removeSystem(nameOfRequest: string, systemName: string): Observable<SystemOptionsReturnCodes> {
    return from<Promise<SystemOptionsReturnCodes>>(
      this.backendService.messageHandler.sendRequestAsync(nameOfRequest, [systemName])
    );
  }

  closeWindow(): void {
    this.backendService.messageHandler.sendRequestAsync('OnCloseWindow');
  }

  windowResize(height: number): void {
    this.backendService.messageHandler.sendRequestAsync('ChangeHeight', [height]);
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
    return this.localStorageService.getStorage(scope);
  }
}
