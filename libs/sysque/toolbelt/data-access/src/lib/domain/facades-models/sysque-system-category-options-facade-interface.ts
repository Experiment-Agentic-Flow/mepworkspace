/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from '@angular/core';
import { SysqueElectricalState } from '@hcworkspace/sysque/toolbelt/feature';
import { Observable } from 'rxjs';
import { CategoryOptionsReturnCodes } from '../../../../../feature/src/lib/models/category-options-return-codes';
import { SystemOptionsReturnCodes } from 'libs/sysque/toolbelt/feature/src/lib/sysque-system-category-options/sysque-system-category-options.component';

export interface ISystemCategoryOptionsFacade {
    requestSystemOptions(nameOfRequest: string, systemName: string, selectedSystemOrCategory: string, oldSystemName?: string): Observable<SystemOptionsReturnCodes>;
    requestCategoryOptions(requestName: string, newCategoryName: string, systemName: string, oldCategoryName?: string): Observable<CategoryOptionsReturnCodes>;
    closeWindow(): void;
    windowResize(height: number): void;    
    updateSystemInfo(systemName: string): void;
    getSystemState(): SysqueElectricalState;
}

export const SYSTEM_CATEGORY_OPTIONS_FACADE_TOKEN = new InjectionToken<ISystemCategoryOptionsFacade>('SYSTEM_CATEGORY_OPTIONS_FACADE_TOKEN');
