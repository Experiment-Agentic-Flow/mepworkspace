/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { ISysQueGaugeFacade } from '../../../../../data-access/src/lib/domain/facades-models/sysque-gauge-facade-interface';
import { SysQueGaugeService } from '../../../../../utils/src/lib/sysque-backend/sysque-gauge-service';
import { LocalStorageService } from "../../../../../utils/src/lib/local-storage/local-storage.service";
import { GlobalConstants } from '../../constants/global-constants';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { from, Observable } from 'rxjs';
@Injectable({
  providedIn: 'root',
})
/**
 * Facade class for the SysQueGauge feature.
 * This class provides a simplified interface for interacting with the SysQueGaugeService and LocalStorageService.
 */
export class SysQueGaugeFacade implements ISysQueGaugeFacade {
  constructor(
    public gaugeService: SysQueGaugeService,
    public localStorageService: LocalStorageService
  ) {}

  /**
   * Updates the local storage with the specified key-value pair.
   * @param key - The key for the storage entry.
   * @param value - The value to be stored.
   */
  public updateLocalStorage(key: string, value: any) {
    this.localStorageService.updateStorage(key, value);
  }

  /**
   * Applies the gauge value and returns a promise that resolves to an array of items.
   * @returns A promise that resolves to an array of items.
   */
  public applyGaugeValue(): Promise<Item[]> {
    return this.gaugeService.applyGaugeValue();
  }

  /**
   * Updates the system state in the local storage.
   * @param state - The new system state.
   */
  public updateSystemState(state: SysqueElectricalState): void {
    this.localStorageService.updateDispatchLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY, state);
  }

  /**
   * Retrieves the current system state from the local storage.
   * @returns The current system state.
   */
  public getSystemState(): SysqueElectricalState {
    return this.localStorageService.getStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
  }

  /**
   * Rotates the SysQue connect with the specified angle.
   * @param angle - The angle to rotate the SysQue connect.
   */
  public rotateSysQueConnect(angle: string): void {
    this.gaugeService.rotateSysQueConnect(angle);
  }

  /**
   * Initializes the SysQue gauge.
   */
  public initializeSysQueGauge(): void {
    this.gaugeService.initializeSysQueGauge();
  }
  
  /**
   * Closes the window.
   */
  public closeWindow(): void {
    this.gaugeService.closeWindow();
  }
}
