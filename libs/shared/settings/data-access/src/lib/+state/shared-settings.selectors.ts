import { createFeatureSelector, createSelector } from '@ngrx/store';
import {
  SHARED_SETTINGS_FEATURE_KEY,
  UserAppSettingsState,
} from './shared-settings.reducer';
import { CanvasSettings, PolarSettings } from '@hcworkspace/data-models/estimate-models';

const defaultData: { canvasSettings: CanvasSettings, polarSettings: PolarSettings } = {
  canvasSettings: {
    verticalLength: '',
    adderValue: 0,
    showOnCanvas: true
  },
  polarSettings: {
    polarCountEnabled: false,
    angleInterval: 45,
  }
}

const getSharedSettingsState = createFeatureSelector<UserAppSettingsState>(SHARED_SETTINGS_FEATURE_KEY);
const getUserAppDataLoaded = createSelector(
  getSharedSettingsState, (state) => state.userAppDataLoaded
);

const getUserAppData = createSelector(
  getSharedSettingsState, (state) => state.userAppSettings
);

export const getCanvasSettings = createSelector(getUserAppData, state => state?.canvasSettings ?? defaultData.canvasSettings);
export const getPolarSettings = createSelector(getCanvasSettings, state => state?.polarSettings ?? defaultData.polarSettings);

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
