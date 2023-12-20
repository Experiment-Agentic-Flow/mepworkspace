import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ToolBeltState } from './tool-belt.reducer';
import * as fromToolBeltReducer from './tool-belt.reducer';

export const selectElectricalToolBeltState = createFeatureSelector<ToolBeltState>(fromToolBeltReducer.toolBeltFeatureKey);

export const selectToolBeltItems = createSelector(selectElectricalToolBeltState, (state) =>state.accordionGroups.filter((s) => s.apps.includes('Electrical')));

export const selectSystemInfo = createSelector(selectElectricalToolBeltState, (state) => state.systemInfo);

export const selectCategories = createSelector(selectElectricalToolBeltState, (state) => state.categoryList);

export const selectFittings = createSelector(selectElectricalToolBeltState, (state) => state.fittingsList);

export const selectHangerSpecifications = createSelector(selectElectricalToolBeltState, (state) => state.hangerSpecifications);

export const selectFolderPath = createSelector(selectElectricalToolBeltState, (state) => {return { folderPath : state.folderPath, statusCode : state.statusCode}});

export const selectSysquePopup = createSelector(selectElectricalToolBeltState, (state) => state.sysquePopupConfig);

export const selectAddFittingMode= createSelector(selectElectricalToolBeltState, (state) => state.addFittingMode);

export const selectManageMode = createSelector(selectElectricalToolBeltState, (state) => state.manageMode);

export const selectShowAddFittingResultPanel = createSelector(selectElectricalToolBeltState, (state) => state.showAddFittingResultPanel);

export const selectCreateSearchOptions= createSelector(selectElectricalToolBeltState, (state) => state.curateSearchOptions);

export const selectCurateSearchLastIndex= createSelector(selectElectricalToolBeltState, (state) => state.curateSearchLastIndex);

export const selectLastCurateSearchQuery= createSelector(selectElectricalToolBeltState, (state) => state.lastCurateSearchQuery);

export const selectHideGetMoreCurateSearchResult= createSelector(selectElectricalToolBeltState, (state) => state.hideGetMoreCurateSearchResult);

export const selectCurateSearchResult= createSelector(selectElectricalToolBeltState, (state) => state.curateSearchResult);

export const selectRootPath = createSelector(selectElectricalToolBeltState, (state) => state.rootPath);

export const selectTreeViewItems = createSelector(selectElectricalToolBeltState, (state) => state.treeViewItems);

export const selectUpdatedTreeViewItem = createSelector(selectElectricalToolBeltState, (state) => state.updatedTreeViewItem);

export const selectTreeViewResultInformation = createSelector(selectElectricalToolBeltState, (state) => state.treeViewResultInformation);
