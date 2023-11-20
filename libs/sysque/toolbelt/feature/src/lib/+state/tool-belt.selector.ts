import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ToolBeltState } from './tool-belt.reducer';
import * as fromToolBeltReducer from './tool-belt.reducer';

export const selectElectricalToolBeltState = createFeatureSelector<ToolBeltState>(fromToolBeltReducer.toolBeltFeatureKey);

export const selectToolBeltItems = createSelector(selectElectricalToolBeltState, (state) =>state.accordionGroups.filter((s) => s.apps.includes('Electrical')));

export const selectSystemInfo = createSelector(selectElectricalToolBeltState, (state) => state.systemInfo);

export const selectCategories = createSelector(selectElectricalToolBeltState, (state) => state.categoryList);

export const selectHangerSpecifications = createSelector(selectElectricalToolBeltState, (state) => state.hangerSpecifications);

export const selectSysquePopup = createSelector(selectElectricalToolBeltState, (state) => state.sysquePopupConfig);

export const selectAddFittingMode= createSelector(selectElectricalToolBeltState, (state) => state.addFittingMode);

export const selectManageMode = createSelector(selectElectricalToolBeltState, (state) => state.manageMode);

export const selectShowAddFittingResultPanel = createSelector(selectElectricalToolBeltState, (state) => state.showAddFittingResultPanel);

export const selectSelectionExists = createSelector(selectElectricalToolBeltState, (state) => state.selectionExists);
