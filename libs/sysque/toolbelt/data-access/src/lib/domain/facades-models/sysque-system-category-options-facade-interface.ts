/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from '@angular/core';
import { SysqueElectricalState, SystemOptionsReturnCodes } from '@hcworkspace/sysque/toolbelt/feature';
import { Observable } from 'rxjs';
import { CategoryOptionsReturnCodes } from '../../../../../feature/src/lib/models/category-options-return-codes';

export interface ISystemCategoryOptionsFacade {
    requestSystemOptions(nameOfRequest: string, systemName: string, selectedCategory: string, oldSystemName?: string): Observable<SystemOptionsReturnCodes>;
    requestCategoryOptions(requestName: string, newCategoryName: string, systemName: string, oldCategoryName?: string): CategoryOptionsReturnCodes;
    closeWindow(): void;
    windowResize(height: number): void;    
    updateSystemInfo(systemName: string): void;
    getSystemState(): SysqueElectricalState;
    updateSystemState(state: SysqueElectricalState): void;
    showWindow(): void;
}

export const SYSTEM_CATEGORY_OPTIONS_FACADE_TOKEN = new InjectionToken<ISystemCategoryOptionsFacade>('SYSTEM_CATEGORY_OPTIONS_FACADE_TOKEN');
