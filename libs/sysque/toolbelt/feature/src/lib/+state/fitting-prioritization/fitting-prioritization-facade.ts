/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { IFittingPrioritizationFacade } from '../../../../../data-access/src/lib/domain/facades-models/fitting-prioritization-facade-interface';
import { BackendService, LocalStorageService } from '../../../../../utils/src';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { GlobalConstants } from '../../constants/global-constants';
import { SystemInfo } from '../../../../../data-access/src/lib/domain/system-info';
import { Observable, of } from 'rxjs';
import { FittingPrioritization } from '../../../../../data-access/src/lib/domain/fitting-prioritization-types';
import { FittingPrioritizationReturnCodes } from '../../models/fitting-prioritization-return-codes-types';

@Injectable({
  providedIn: 'root',
})
export class FittingPrioritizationFacade implements IFittingPrioritizationFacade {
  constructor(public backendService: BackendService, private localStorageService: LocalStorageService) {}

  public closeWindow(): void {
    this.backendService.onCloseWindow();
  }

  public resizeWindowHeight(height: number): void {
    if (!!height) {
      this.backendService.changeDialogHeight(height);
    }
  }

  public getState(): SysqueElectricalState {
    return this.localStorageService.getStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY) as SysqueElectricalState;
  }

  public getSystems(): Observable<SystemInfo[]> {
    const result = this.backendService.messageHandler.sendRequest(GlobalConstants.GetListOfSystems);
    return of(result as SystemInfo[]);
  }

  public getShapes(systemName: string): Observable<string[]> {
    const result = this.backendService.messageHandler.sendRequest(GlobalConstants.GetShapes, [systemName]);
    return of(result as string[]);
  }

  public getFittingTypes(systemName: string, shape: string): Observable<string[]> {
    const result = this.backendService.messageHandler.sendRequest(GlobalConstants.GetFittingTypes, [systemName, shape]);
    return of(result as string[]);
  }

  public getItems(systemName: string, shape: string): Observable<FittingPrioritization[]> {
    const result = this.backendService.messageHandler.sendRequest(GlobalConstants.GetFittingsBySystemAndShape, [systemName, shape, ]);
    return of(result as FittingPrioritization[]);
  }

  public reorderFittings(reorderItems: FittingPrioritization[], systemName: string, shape: string): FittingPrioritizationReturnCodes{
    return this.backendService.messageHandler.sendRequest(GlobalConstants.ReorderFittings, [reorderItems, systemName, shape]);
  };
}
