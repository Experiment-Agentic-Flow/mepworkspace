import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ApplyPanelDataKey, ApplyPanelDataState } from './panel-data-reducer';

export const selectApplyPanelDataState = createFeatureSelector<ApplyPanelDataState>(ApplyPanelDataKey);

export const selectProjectList = createSelector(selectApplyPanelDataState, (state) => state.projectList);

export const selectPanelList = (projectName: string) =>
  createSelector(selectApplyPanelDataState, (state) => state.panelList.filter((p) => p.project === projectName));

export const selectCircuitList = (projectName: string, panelName: string) =>
  createSelector(selectApplyPanelDataState, (state) =>
    state.circuitList.filter((p) => p.project === projectName && p.panel === panelName)
  );

