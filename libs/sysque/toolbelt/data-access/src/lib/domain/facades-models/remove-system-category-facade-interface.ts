/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from '@angular/core';
import { SysqueElectricalState } from '@hcworkspace/sysque/toolbelt/feature';
import { SystemOptionsReturnCodes } from 'libs/sysque/toolbelt/feature/src/lib/sysque-system-category-options/sysque-system-category-options.component';
import { Observable } from 'rxjs';

export interface IRemoveSystemCategoryFacade {
  removeSystem(nameOfRequest: string, systemName: string): Observable<SystemOptionsReturnCodes>;
  closeWindow(): void;
  windowResize(height: number): void;
  updateSystemInfo(systemName: string): void;
  getSystemState(): SysqueElectricalState;
}

export const REMOVE_SYSTEM_CATEGORY_FACADE_TOKEN = new InjectionToken<IRemoveSystemCategoryFacade>(
  'REMOVE_SYSTEM_CATEGORY_FACADE_TOKEN'
);
