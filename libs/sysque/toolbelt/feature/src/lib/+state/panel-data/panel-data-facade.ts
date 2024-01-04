/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from "@angular/core";
import { IPanelDataFacade } from "../../../../../data-access/src/lib/domain/facades-models/panel-data-facade";
import { Store } from "@ngrx/store";
import { ApplyPanelDataState, InitializeCircuitData, InitializePanelData, InitializeProjectData, selectCircuitList, selectPanelList, selectProjectList } from "../../..";

@Injectable({
    providedIn: 'root'
})
export class PanelDataFacade implements IPanelDataFacade {
    constructor(private panelStore: Store<ApplyPanelDataState>) {
    }

    initializeProjectData() {
        this.panelStore.dispatch(InitializeProjectData());
        return this.panelStore.select(selectProjectList);
    }

    getPanelData(projectName: any) {
        this.panelStore.dispatch(InitializePanelData());
        return this.panelStore.select(selectPanelList(projectName));
    }

    getCircuitData(projectName: any, panelName: any) {
        this.panelStore.dispatch(InitializeCircuitData());
        return this.panelStore.select(selectCircuitList(projectName, panelName));
    }
}