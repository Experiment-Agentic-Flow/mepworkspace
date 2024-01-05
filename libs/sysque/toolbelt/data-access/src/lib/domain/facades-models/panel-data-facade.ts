/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from "@angular/core";

export interface IPanelDataFacade{
    initializeProjectData(): any;
    getPanelData(projectName: any): any;
    getCircuitData(projectName: any, panelName: any): any;
}

export const PANEL_DATA_FACADE_TOKEN = new InjectionToken<IPanelDataFacade>('PANEL_DATA_FACADE_TOKEN');