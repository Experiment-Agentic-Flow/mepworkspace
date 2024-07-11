/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from '@angular/core';
import { SysqueElectricalState } from '@hcworkspace/sysque/toolbelt/feature';
import { CategoryOptionsReturnCodes } from '../../../../../feature/src/lib/models/category-options-return-codes';
import { SystemOptionsReturnCodes } from '../../../../../feature/src/lib/sysque-system-category-options/sysque-system-category-options.component';
import { Observable } from 'rxjs';

export interface IDeleteSystemCategoryFacade {
  removeSystem(nameOfRequest: string, systemName: string): Observable<SystemOptionsReturnCodes>;
  deleteCategory(requestName: string, categoryName: string, systemName: string): Observable<CategoryOptionsReturnCodes>;
  closeWindow(): void;
  windowResize(height: number): void;
  updateSystemInfo(systemName: string): void;
  getSystemState(): SysqueElectricalState;
}

export const DELETE_SYSTEM_CATEGORY_FACADE_TOKEN = new InjectionToken<IDeleteSystemCategoryFacade>(
  'DELETE_SYSTEM_CATEGORY_FACADE_TOKEN'
);
