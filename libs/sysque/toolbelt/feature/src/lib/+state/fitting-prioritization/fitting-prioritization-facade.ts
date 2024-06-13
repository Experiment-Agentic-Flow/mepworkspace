/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { IFittingPrioritizationFacade } from '../../../../../data-access/src/lib/domain/facades-models/fitting-prioritization-facade-interface';
import { BackendService, LocalStorageService } from '../../../../../utils/src';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { GlobalConstants } from '../../constants/global-constants';

@Injectable({
  providedIn: 'root',
})
export class FittingPrioritizationFacade implements IFittingPrioritizationFacade {
  constructor(public backendService: BackendService, private localStorageService: LocalStorageService) {}

  public closeWindow(): void {
    this.backendService.onCloseWindow();
  }

  public windowResize(height: number): void {
    if (!!height ) {
      this.backendService.changeDialogHeight(height);
    }
  }

  public getState(): SysqueElectricalState {
    return this.localStorageService.getStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY) as SysqueElectricalState;
  }
}
