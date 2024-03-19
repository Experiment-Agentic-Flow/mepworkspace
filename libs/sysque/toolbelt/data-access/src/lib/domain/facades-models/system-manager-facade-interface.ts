/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from '@angular/core';
import { DisplayUnit } from '@hcworkspace/sysque/toolbelt/feature';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { Observable } from 'rxjs';

export interface ISystemManagerFacade {
  showWindow(): void;
  getVisibleInvisibleSystems(): Observable<SystemInfo[]>;
}

export const SYSTEM_MANAGER_FACADE_TOKEN = new InjectionToken<ISystemManagerFacade>('SYSTEM_MANAGER_FACADE_TOKEN');
