import { createFeatureSelector, createSelector } from '@ngrx/store';
import {
  SHARED_SETTINGS_FEATURE_KEY,
  UserSettingsState,
} from './shared-settings.reducer';

const getSharedSettingsState = createFeatureSelector<UserSettingsState>(SHARED_SETTINGS_FEATURE_KEY);

const isScalesLoading = createSelector(getSharedSettingsState, (state) => state.scalesLoading);
const allScales = createSelector(getSharedSettingsState, state => state.scales);
const allScaleCategories = createSelector(allScales, state => ['All', ...new Set(state?.map(x => x.category))]);

export const sharedSettingsQuery ={
  isScalesLoading,
  allScales,
  allScaleCategories
}
