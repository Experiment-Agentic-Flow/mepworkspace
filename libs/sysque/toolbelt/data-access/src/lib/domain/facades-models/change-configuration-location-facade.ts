/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';

export interface IConfigurationLocationFacade {
    folderPath$: Observable<{folderPath: string, statusCode: number}>;
    closeWindow(): Observable<boolean>;
    windowResize(height: number): void;
    folderSelection(): Observable<{folderPath: string, statusCode: number}>;
    changeFolderPath(): void;
    setFolderPath(path: string): void;
    getFolderPath(): string;
}

export const CONFIGURATION_LOCATION_FACADE_TOKEN = new InjectionToken<IConfigurationLocationFacade>('CONFIGURATION_LOCATION_FACADE_TOKEN');