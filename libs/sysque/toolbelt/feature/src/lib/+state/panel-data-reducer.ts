
import { CircuitList, PanelList, ProjectList } from "../models/paneldata-info";
import { ApplyPanelDataActionsNames } from "./panel-data-action-name";
import { InitializeProjectData, InitializePanelData, InitializeCircuitData, InitializeProjectDataSuccess } from "./panel-data-actions";
import { createReducer, on } from "@ngrx/store";

export const ApplyPanelDataKey = "ApplyPanelData";

export interface ApplyPanelDataState {
    projectList: ProjectList[];
    panelList: PanelList[];
    circuitList: CircuitList[];
}

export const InitialPanelDataState: ApplyPanelDataState = {
    projectList: [],
    panelList: [],
    circuitList: []
};

export const ApplyPanelDataReducer = createReducer(InitialPanelDataState,
    on(InitializeProjectDataSuccess, (state,action) => ({
        ...state,
        projectList: action.projectList
        

    })));

