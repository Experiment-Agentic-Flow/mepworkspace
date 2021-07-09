import { createFeatureSelector, createSelector } from '@ngrx/store';
import {
  SHARED_SETTINGS_FEATURE_KEY,
  UserAppSettingsState,
} from './shared-settings.reducer';

const getSharedSettingsState = createFeatureSelector<UserAppSettingsState>(SHARED_SETTINGS_FEATURE_KEY);
const getUserAppDataLoaded = createSelector(
  getSharedSettingsState, (state) => state.userAppDataLoaded
);

const getUserAppData = createSelector(
  getSharedSettingsState, (state) => state.userAppSettings
);

export const getCanvasSettings = createSelector(getUserAppData, state => state?.canvasSettings);
export const getPolarSettings = createSelector(getCanvasSettings, state => state?.polarSettings);

export const getSelectedSymbolPointIds  = createSelector(getSharedSettingsState, (state) => state.selectedSymbolPointIds);
export const getSelectedSymbolPointIdsStatus = createSelector(getSharedSettingsState, (state) => state.loadedSelectedSymbolPointIds);

export const updatedSymbolPointIds  = createSelector(getSharedSettingsState, (state) => state.selectedSymbolPointIds);
export const updatedSymbolPointIdsStatus = createSelector(getSharedSettingsState, (state) => state.loadedupdatedSymbolPointIds)

export const sharedSettingsQuery = {
  getUserAppDataLoaded,
  getUserAppData,
  getCanvasSettings,
  getPolarSettings,
  getSelectedSymbolPointIds,
  getSelectedSymbolPointIdsStatus,
  updatedSymbolPointIds,
  updatedSymbolPointIdsStatus
}
