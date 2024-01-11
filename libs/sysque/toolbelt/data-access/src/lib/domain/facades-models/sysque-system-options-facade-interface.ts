/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from '@angular/core';

export interface ISystemOptionsFacade {
    requestSystemOptions(nameOfRequest: string, systemName: string, selectedCategory: string, oldSystemName?: string): any;
}

export const SYSTEM_OPTIONS_FACADE_TOKEN = new InjectionToken<ISystemOptionsFacade>('SYSTEM_OPTIONS_FACADE_TOKEN');