import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ApplyPanelDataKey, ApplyPanelDataState } from './panel-data-reducer';

export const selectApplyPaneldataState = createFeatureSelector<ApplyPanelDataState>(ApplyPanelDataKey);

export const selectProjectList = createSelector(selectApplyPaneldataState, (state) => state.projectList);

export const selectPanelList = (projectName: string) =>
  createSelector(selectApplyPaneldataState, (state) => state.panelList.filter((s) => s.project === projectName));
  
export const selectCircuitList = (projectName: string, panelName: string) =>
  createSelector(selectApplyPaneldataState, (state) =>
    state.circuitList.filter((s) => s.project === projectName && s.panel === panelName)
  );
