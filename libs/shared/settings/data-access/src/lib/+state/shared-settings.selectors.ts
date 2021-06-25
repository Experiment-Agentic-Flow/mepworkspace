import { createFeatureSelector, createSelector } from '@ngrx/store';
import {
  SHARED_SETTINGS_FEATURE_KEY,
  SharedSettingsPartialState,
  UserSettingsState,

} from './shared-settings.reducer';

// Lookup the 'SharedSettingsDataAccess' feature state managed by NgRx
const getSharedSettingsState = createFeatureSelector<UserSettingsState>(SHARED_SETTINGS_FEATURE_KEY);

const isScalesLoading = createSelector(getSharedSettingsState, (state) => state.scalesLoading);
const allScales = createSelector(getSharedSettingsState, state => state.scales);

export const sharedSettingsQuery ={
  isScalesLoading,
  allScales
}
