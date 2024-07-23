/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { ISysQueGaugeFacade } from '../../../../../data-access/src/lib/domain/facades-models/sysque-gauge-facade-interface';
import { SysQueGaugeService } from '../../../../../utils/src/lib/sysque-backend/sysque-gauge-service';
import { LocalStorageService } from '@hcworkspace/sysque/toolbelt/utils';
import { GlobalConstants } from '../../constants/global-constants';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { from, Observable } from 'rxjs';
@Injectable({
  providedIn: 'root',
})
export class SysQueGaugeFacade implements ISysQueGaugeFacade {
  constructor(
    public gaugeService: SysQueGaugeService,
    public localStorageService: LocalStorageService
  ) {}

  public updateLocalStorage(key: string, value: any) {
    this.localStorageService.updateStorage(key, value);
  }

  public async applyGaugeValue(): Promise<Item[]> {
    return await this.gaugeService.applyGaugeValue();
  }

  public updateSystemState(state: SysqueElectricalState): void {
    this.localStorageService.updateDispatchLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY, state);
  }

  public getSystemState(): SysqueElectricalState {
    return this.localStorageService.getStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
  }

  public rotateSysQueConnect(angle: string): void {
    this.gaugeService.rotateSysQueConnect(angle);
  }

  public initializeSysQueGauge(): void {
    this.gaugeService.initializeSysQueGauge();
  }

  public getFittings(systemName: string, categoryName: string): Observable<Item[]> {
    return from<Promise<Item[]>>(
      this.gaugeService.messageHandler.sendRequestAsync(GlobalConstants.GetFittingsBySystemNameAndCategory, [
        systemName,
        categoryName,
      ])
    );
  }

  public closeWindow(): void {
    this.gaugeService.closeWindow();
  }
}
