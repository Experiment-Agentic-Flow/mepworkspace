/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from '@angular/core';
import { SysqueElectricalState } from '@hcworkspace/sysque/toolbelt/feature';

export interface IFittingPrioritizationFacade {
    closeWindow(): void;
    windowResize(height: number, width: number): void;
    getState(): SysqueElectricalState;
}

export const FITTING_PRIORITIZATION_FACADE_TOKEN = new InjectionToken<IFittingPrioritizationFacade>('FITTING_PRIORITIZATION_FACADE_TOKEN');