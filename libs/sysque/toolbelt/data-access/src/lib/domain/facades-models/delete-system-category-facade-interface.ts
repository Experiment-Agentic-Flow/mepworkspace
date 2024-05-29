/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from '@angular/core';
import { SysqueElectricalState, SystemOptionsReturnCodes } from '@hcworkspace/sysque/toolbelt/feature';
import { CategoryOptionsReturnCodes } from 'libs/sysque/toolbelt/feature/src/lib/models/category-options-return-codes';
import { Observable } from 'rxjs';

export interface IDeleteSystemCategoryFacade {
  deleteSystem(nameOfRequest: string, systemName: string): Observable<SystemOptionsReturnCodes>;
  deleteCategory(requestName: string, categoryName: string, systemName: string): CategoryOptionsReturnCodes;
  closeWindow(): void;
  windowResize(height: number): void;
  updateSystemInfo(systemName: string): void;
  getSystemState(): SysqueElectricalState;
}

export const DELETE_SYSTEM_CATEGORY_FACADE_TOKEN = new InjectionToken<IDeleteSystemCategoryFacade>(
  'DELETE_SYSTEM_CATEGORY_FACADE_TOKEN'
);
