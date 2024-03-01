/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';

export interface IConfigurationLocationFacade {
  closeWindow(): Observable<boolean>;
  windowResize(height: number): void;
  folderSelection(): Observable<{ folderPath: string; statusCode: number }>;
  updateSystemInfo(): void;
  setFolderPath(path: string): void;
  getFolderPath(): string;
  getLocalStorage(key: string): any;
  updateLocalStorage(key: string, value: any): any;
  showWindow(): void;
}

export const CONFIGURATION_LOCATION_FACADE_TOKEN = new InjectionToken<IConfigurationLocationFacade>(
  'CONFIGURATION_LOCATION_FACADE_TOKEN'
);
