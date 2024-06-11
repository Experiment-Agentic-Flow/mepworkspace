/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from '@angular/core';
import { SysqueElectricalState } from '@hcworkspace/sysque/toolbelt/feature';
import { Observable } from 'rxjs';
import { SystemInfo } from '../system-info';
import { Item } from '../item';
import { FittingPrioritizationReturnCodes } from '../../../../../feature/src/lib/models/fitting-prioritization-return-codes';

export interface IFittingPrioritizationFacade {
  closeWindow(): void;
  windowResize(height: number, width: number): void;
  getState(): SysqueElectricalState;
  getSystems(): Observable<SystemInfo[]>;
  getShapes(systemName: string): Observable<string[]>;
  getFittyngTypes(systemName: string, shape: string): Observable<string[]>;
  getItems(systemName: string, shape: string, fittingType: string): Observable<Item[]>;
  reorderFittings(reorderItems: Item[], systemName: string, shape: string, fittingType: string): FittingPrioritizationReturnCodes;
}

export const FITTING_PRIORITIZATION_FACADE_TOKEN = new InjectionToken<IFittingPrioritizationFacade>(
  'FITTING_PRIORITIZATION_FACADE_TOKEN'
);
