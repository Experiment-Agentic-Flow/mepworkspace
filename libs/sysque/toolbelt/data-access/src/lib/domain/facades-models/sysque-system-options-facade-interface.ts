/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from '@angular/core';
import { SysqueElectricalState, SystemOptionsReturnCodes } from '@hcworkspace/sysque/toolbelt/feature';
import { SystemState } from 'libs/sysque/toolbelt/feature/src/lib/models/system-state';
import { Observable } from 'rxjs';

export interface ISystemOptionsFacade {
    requestSystemOptions(nameOfRequest: string, systemName: string, selectedCategory: string, oldSystemName?: string): Observable<SystemOptionsReturnCodes>;
    closeWindow(): void;
    windowResize(height: number): void;    
    updateSystemInfo(systemName: string): void;
    getSystemState(): SysqueElectricalState;
    showWindow(): void;
}

export const SYSTEM_OPTIONS_FACADE_TOKEN = new InjectionToken<ISystemOptionsFacade>('SYSTEM_OPTIONS_FACADE_TOKEN');
