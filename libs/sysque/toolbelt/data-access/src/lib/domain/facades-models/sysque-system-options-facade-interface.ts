/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';

export interface ISystemOptionsFacade {
    requestSystemOptions(nameOfRequest: string, systemName: string, selectedCategory: string, oldSystemName?: string): Observable<any>;
    closeWindow(): Observable<boolean>;
    windowResize(height: number): void;    
    updateSystemInfo(systemName: string): unknown;
    getLocalStorageUpdate(): Observable<string>;
    getLocalStorageItem(key:string):string;
}

export const SYSTEM_OPTIONS_FACADE_TOKEN = new InjectionToken<ISystemOptionsFacade>('SYSTEM_OPTIONS_FACADE_TOKEN');
