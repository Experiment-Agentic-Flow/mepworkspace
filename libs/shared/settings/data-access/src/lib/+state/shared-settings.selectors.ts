import { createFeatureSelector, createSelector } from '@ngrx/store';
import {
  SHARED_SETTINGS_FEATURE_KEY,
  SharedSettingsPartialState,
  UserSettingsState,

} from './shared-settings.reducer';

// Lookup the 'SharedSettingsDataAccess' feature state managed by NgRx
export const getSharedSettingsState = createFeatureSelector<SharedSettingsPartialState, UserSettingsState>(
  SHARED_SETTINGS_FEATURE_KEY
);
