/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';

export interface IRemoveSystemFacade {
    removeSystem(nameOfRequest: string, systemName: string): Observable<any>;
    closeWindow(): any;
    windowResize(height: number): void;
    updateSystemInfo(systemName: string): unknown;
    getLocalStorageItem(key:string):string;
    showWindow(): any;
}

export const REMOVE_SYSTEM_FACADE_TOKEN = new InjectionToken<IRemoveSystemFacade>('REMOVE_SYSTEM_FACADE_TOKEN');
