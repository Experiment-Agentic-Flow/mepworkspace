/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from "@angular/core";
import { IPanelDataFacade } from "../../../../../data-access/src/lib/domain/facades-models/panel-data-facade";
import { Store } from "@ngrx/store";
import { ApplyPanelDataState,  ChangeApplyPanelDialogSize,  InitializeCircuitData, InitializePanelData, InitializeProjectData, ValidatePanelCircuitData, selectCircuitList, selectPanelList, selectProjectList, selectValidElementSelection } from "../../..";

@Injectable({
    providedIn: 'root'
})
export class PanelDataFacade implements IPanelDataFacade {
    constructor(private panelStore: Store<ApplyPanelDataState>) {
    }
    windowResize(height: number): void {
        this.panelStore.dispatch(ChangeApplyPanelDialogSize({ height: height }));
    }

    validateSelection() {
        this.panelStore.dispatch(ValidatePanelCircuitData());
        return this.panelStore.select(selectValidElementSelection);
    }

    initializeProjectData() {
        this.panelStore.dispatch(InitializeProjectData());
        return this.panelStore.select(selectProjectList);
    }

    getPanelData(projectName: string,initialize:boolean) {
        this.panelStore.dispatch(InitializePanelData({ projectName: projectName ,initialize:initialize}));
        return this.panelStore.select(selectPanelList());
    }

    getCircuitData(projectName: string, panelName: string) {
        this.panelStore.dispatch(InitializeCircuitData({ projectName: projectName, panelName: panelName }));
        return this.panelStore.select(selectCircuitList(projectName, panelName));
    }
}