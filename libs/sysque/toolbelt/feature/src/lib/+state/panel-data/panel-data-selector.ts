import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ApplyPanelDataKey, ApplyPanelDataState } from './panel-data-reducer';

export const selectApplyPanelDataState = createFeatureSelector<ApplyPanelDataState>(ApplyPanelDataKey);

export const selectProjectList = createSelector(selectApplyPanelDataState, (state) => state.projectList);

export const selectPanelList = () =>
  createSelector(selectApplyPanelDataState, (state) => state.panelList);

export const selectCircuitList = (projectName: string, panelName: string) =>
  createSelector(selectApplyPanelDataState, (state) =>
    state.circuitList);

    export const selectValidElementSelection = createSelector(selectApplyPanelDataState, (state) => state.validSelection);

    export const applyPaneldataResult = createSelector(selectApplyPanelDataState, (state) => state.validSelection);
 

