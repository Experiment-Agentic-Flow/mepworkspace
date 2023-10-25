import { createFeatureSelector, createSelector } from "@ngrx/store";
import { ApplyPanelDataKey, ApplyPanelDataState } from "./panel-data-reducer";

export const selectApplyPaneldataState = createFeatureSelector<ApplyPanelDataState>(ApplyPanelDataKey);
export const selectProjectList = createSelector(selectApplyPaneldataState, (state) => state.projectList);
export const selectPanelList = createSelector(selectApplyPaneldataState, (state) => state.panelList);
export const selectCircuitList = createSelector(selectApplyPaneldataState, (state) => state.circuitList);