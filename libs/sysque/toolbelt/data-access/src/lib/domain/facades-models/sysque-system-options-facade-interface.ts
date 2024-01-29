/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from '@angular/core';
import { SystemOptionsReturnCodes } from '@hcworkspace/sysque/toolbelt/feature';
import { Observable } from 'rxjs';

export interface ISystemOptionsFacade {
    requestSystemOptions(nameOfRequest: string, systemName: string, selectedCategory: string, oldSystemName?: string): Observable<SystemOptionsReturnCodes>;
    closeWindow(): void;
    windowResize(height: number): void;    
    updateSystemInfo(systemName: string): void;
    getLocalStorageItem(key:string):string;
    showWindow(): any;
}

export const SYSTEM_OPTIONS_FACADE_TOKEN = new InjectionToken<ISystemOptionsFacade>('SYSTEM_OPTIONS_FACADE_TOKEN');
