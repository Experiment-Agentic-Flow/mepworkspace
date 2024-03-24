/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from "@angular/core";

export interface ICableTraySystemFacade {
    applyWireFillSpec(projectName:string, wireFillSpecName:string,systemName: string): void;
    getLocalStorage(key: string): any;
}

export const CABLE_TRAY_SYSTEM_FACADE_TOKEN = new InjectionToken<ICableTraySystemFacade>(
    'CABLE_TRAY_SYSTEM_FACADE_TOKEN'
  );
  