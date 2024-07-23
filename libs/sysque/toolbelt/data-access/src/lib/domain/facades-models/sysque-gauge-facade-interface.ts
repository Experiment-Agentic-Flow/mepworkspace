/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from '@angular/core';
import { SysqueElectricalState } from 'libs/sysque/toolbelt/feature/src/lib/models/sysque-electrical-state';
import { Item } from '../item';
import { Observable } from 'rxjs';

export interface ISysQueGaugeFacade {
  initializeSysQueGauge(): void;
  rotateSysQueConnect( angle:string): void;
  getSystemState(): SysqueElectricalState;
  updateSystemState(state : SysqueElectricalState): void 
  applyGaugeValue():Promise<Item[]>;
  updateLocalStorage(key: string, value: any): void;
  getFittings(systemName: string, categoryName: string): Observable<Item[]>
  closeWindow(): void;
}

export const SYSQUE_GAUGE_FACADE_TOKEN = new InjectionToken<ISysQueGaugeFacade>(
  'SYSQUE_GAUGE_FACADE_TOKEN'
);