/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from '@angular/core';
import { SysqueElectricalState, SystemOptionsReturnCodes } from '@hcworkspace/sysque/toolbelt/feature';
import { Observable } from 'rxjs';

export interface ISystemCategoryOptionsFacade {
    requestSystemOptions(nameOfRequest: string, systemName: string, selectedCategory: string, oldSystemName?: string): Observable<SystemOptionsReturnCodes>;
    closeWindow(): void;
    windowResize(height: number): void;    
    updateSystemInfo(systemName: string): void;
    getSystemState(): SysqueElectricalState;
    showWindow(): void;
}

export const SYSTEM_CATEGORY_OPTIONS_FACADE_TOKEN = new InjectionToken<ISystemCategoryOptionsFacade>('SYSTEM_CATEGORY_OPTIONS_FACADE_TOKEN');
