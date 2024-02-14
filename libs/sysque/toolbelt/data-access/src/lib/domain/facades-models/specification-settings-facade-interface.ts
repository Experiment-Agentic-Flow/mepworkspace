/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from '@angular/core';

export interface ISpecificationSettingsFacade {
    closeWindow(): void;
    windowResize(height: number): void;
    showWindow(): void;
}

export const SPECIFICATION_SETTINGS_FACADE_TOKEN = new InjectionToken<ISpecificationSettingsFacade>('SPECIFICATION_SETTINGS_FACADE_TOKEN');
