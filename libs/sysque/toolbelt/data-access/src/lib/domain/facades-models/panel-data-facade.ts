/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from "@angular/core";
import { Observable } from "rxjs";

export interface IPanelDataFacade{
    initializeProjectData(): any;
    getPanelData(projectName: string,initialize:boolean): any;
    getCircuitData(projectName: any, panelName: any): any;
    validateSelection(): Observable<any>;
    windowResize(height:number): void;
}

export const PANEL_DATA_FACADE_TOKEN = new InjectionToken<IPanelDataFacade>('PANEL_DATA_FACADE_TOKEN');