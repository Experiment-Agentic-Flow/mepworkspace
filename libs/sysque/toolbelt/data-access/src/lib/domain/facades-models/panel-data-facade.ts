/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from "@angular/core";
import { CircuitList, PanelList, ProjectList } from "libs/sysque/toolbelt/feature/src/lib/models/paneldata-info";
import { Observable } from "rxjs";
import { SelectedPanelDataItems } from  "libs/sysque/toolbelt/feature/src/lib/models/selected-panelData-items";


export interface IPanelDataFacade{
    initializeProjectData(): Observable<ProjectList[]>;
    getPanelData(projectName: string,initialize:boolean): Observable<PanelList[]>;
    getCircuitData(projectName: any, panelName: any): Observable<CircuitList[]>;
    validateSelection(): Observable<any>;
    windowResize(height:number): void;
    closeWindow(): Observable<boolean>;
    localStorageUpdate(key:string,value:string): unknown;
    localStorageGetItem(key:string):string;
    applyPanelData(item:SelectedPanelDataItems): Observable<any>;
}

export const PANEL_DATA_FACADE_TOKEN = new InjectionToken<IPanelDataFacade>('PANEL_DATA_FACADE_TOKEN');