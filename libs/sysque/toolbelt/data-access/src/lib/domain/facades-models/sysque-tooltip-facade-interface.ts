/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from "@angular/core";
import { Observable } from "rxjs";

export interface ISysqueTooltipFacade {
    getLocalStorageUpdate(): Observable<string>;
}

export const SYSQUE_TOOLTIP_FACADE_TOKEN = new InjectionToken<ISysqueTooltipFacade>('SYSQUE_TOOLTIP_FACADE_TOKEN');