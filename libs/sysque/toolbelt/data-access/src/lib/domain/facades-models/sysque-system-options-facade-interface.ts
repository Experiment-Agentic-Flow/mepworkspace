/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';

export interface ISystemOptionsFacade {
    requestSystemOptions(nameOfRequest: string, systemName: string, selectedCategory: string, oldSystemName?: string): Observable<any>;
    closeWindow(): any;
    windowResize(height: number): void;    
    updateSystemInfo(systemName: string): unknown;
    getLocalStorageItem(key:string):string;
    showWindow(): any;
}

export const SYSTEM_OPTIONS_FACADE_TOKEN = new InjectionToken<ISystemOptionsFacade>('SYSTEM_OPTIONS_FACADE_TOKEN');
