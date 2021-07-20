import { createFeatureSelector, createSelector } from '@ngrx/store';
import {
  SHARED_SETTINGS_FEATURE_KEY,
  SettingsState,
} from './shared-settings.reducer';

const getSharedSettingsState = createFeatureSelector<SettingsState>(SHARED_SETTINGS_FEATURE_KEY);
const getUserAppAndCustomerDataLoaded = createSelector(
  getSharedSettingsState, (state) => state.userAppAndCustomerDataLoaded
);

const getUserAppAndCustomerData = createSelector(
  getSharedSettingsState, (state) => state.userAppAndCustomerData
);

export const getCanvasSettings = createSelector(getUserAppAndCustomerData, state => state?.canvasSettings);
export const getPolarSettings = createSelector(getCanvasSettings, state => state?.polarSettings);

export const getSelectedSymbolPointIds  = createSelector(getSharedSettingsState, (state) => state.selectedSymbolPointIds);
export const getSelectedSymbolPointIdsStatus = createSelector(getSharedSettingsState, (state) => state.loadedSelectedSymbolPointIds);

export const updatedSymbolPointIds  = createSelector(getSharedSettingsState, (state) => state.selectedSymbolPointIds);
export const updatedSymbolPointIdsStatus = createSelector(getSharedSettingsState, (state) => state.loadedupdatedSymbolPointIds)

export const sharedSettingsQuery = {
  getUserAppAndCustomerDataLoaded,
  getUserAppAndCustomerData,
  getCanvasSettings,
  getPolarSettings,
  getSelectedSymbolPointIds,
  getSelectedSymbolPointIdsStatus,
  updatedSymbolPointIds,
  updatedSymbolPointIdsStatus
}
