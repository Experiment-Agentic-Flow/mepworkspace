/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';

export interface IRemoveSystemFacade {
    removeSystem(nameOfRequest: string, systemName: string): Observable<any>;
    closeWindow(): Observable<boolean>;
    windowResize(height: number): void;
    updateSystemInfo(systemName: string): unknown;
    getLocalStorageUpdate(): Observable<string>;
    getLocalStorageItem(key:string):string;
}

export const REMOVE_SYSTEM_FACADE_TOKEN = new InjectionToken<IRemoveSystemFacade>('REMOVE_SYSTEM_FACADE_TOKEN');
