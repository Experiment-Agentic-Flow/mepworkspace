/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from '@angular/core';
import { SystemOptionsReturnCodes } from '@hcworkspace/sysque/toolbelt/feature';
import { SystemState } from 'libs/sysque/toolbelt/feature/src/lib/models/system-state';
import { Observable } from 'rxjs';

export interface IRemoveSystemFacade {
    removeSystem(nameOfRequest: string, systemName: string): Observable<SystemOptionsReturnCodes>;
    closeWindow(): void;
    windowResize(height: number): void;
    updateSystemInfo(systemName: string): void;
    getSystemState(): SystemState;
    showWindow(): void;
}

export const REMOVE_SYSTEM_FACADE_TOKEN = new InjectionToken<IRemoveSystemFacade>('REMOVE_SYSTEM_FACADE_TOKEN');
