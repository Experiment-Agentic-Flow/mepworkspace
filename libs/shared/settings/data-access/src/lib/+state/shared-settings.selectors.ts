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
const getSelectedSymbolPoints  = createSelector(getSharedSettingsState, (state) => state.selectedSymbolPoints);
const getSelectedSymbolPointsStatus = createSelector(getSharedSettingsState, (state) => state.loadedSelectedSymbolPoints);

const updatedSymbolPoints  = createSelector(getSharedSettingsState, (state) => state.selectedSymbolPoints);
const updatedSymbolPointsStatus = createSelector(getSharedSettingsState, (state) => state.loadedupdatedSymbolPoints)

export const sharedSettingsQuery = {
  getUserAppDataLoaded,
  getUserAppData,
  getCanvasSettings,
  getPolarSettings,
  getSelectedSymbolPoints,
  getSelectedSymbolPointsStatus,
  updatedSymbolPoints,
  updatedSymbolPointsStatus
}
