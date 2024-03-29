/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from '@angular/core';
import { SysqueElectricalState, SystemOptionsReturnCodes } from '@hcworkspace/sysque/toolbelt/feature';
import { Observable } from 'rxjs';

export interface IRemoveSystemCategoryFacade {
    removeSystem(nameOfRequest: string, systemName: string): Observable<SystemOptionsReturnCodes>;
    closeWindow(): void;
    windowResize(height: number): void;
    updateSystemInfo(systemName: string): void;
    getSystemState(): SysqueElectricalState;
    showWindow(): void;
}

export const REMOVE_SYSTEM_CATEGORY_FACADE_TOKEN = new InjectionToken<IRemoveSystemCategoryFacade>('REMOVE_SYSTEM_CATEGORY_FACADE_TOKEN');
