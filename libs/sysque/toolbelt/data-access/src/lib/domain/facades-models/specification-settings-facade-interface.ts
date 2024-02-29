/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from '@angular/core';
import { ProjectList } from 'libs/sysque/toolbelt/feature/src/lib/models/paneldata-info';

export interface ISpecificationSettingsFacade {
    closeWindow(): void;
    windowResize(height: number): void;
    showWindow(): void;
    sendPopupRoutingAction(route: string, width: number, height: number): any;
    getProjectsList(): ProjectList[];
}

export const SPECIFICATION_SETTINGS_FACADE_TOKEN = new InjectionToken<ISpecificationSettingsFacade>('SPECIFICATION_SETTINGS_FACADE_TOKEN');
