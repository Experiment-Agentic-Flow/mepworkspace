import { createAction, props } from "@ngrx/store";
import { ApplyPanelDataActionsNames } from "./panel-data-action-name";
import { PanelList, ProjectList } from "../models/paneldata-info";

export const InitializeProjectData = createAction(ApplyPanelDataActionsNames.InitializeProjectData());

export const InitializeProjectDataSuccess = createAction(ApplyPanelDataActionsNames.InitializeProjectDataSuccess(),
    props<{ projectList: ProjectList[] }>());

export const InitializePanelData = createAction(ApplyPanelDataActionsNames.InitializePanelData(),
    props<{ projectList: ProjectList[] }>());
    
export const InitializeCircuitData = createAction(ApplyPanelDataActionsNames.InitializeCircuitData(),
    props<{ projectList: PanelList[] }>());