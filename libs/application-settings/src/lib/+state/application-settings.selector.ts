import { createFeatureSelector } from '@ngrx/store';
import { ApplicationSettingsState, APPLICATION_SETTINGS__FEATURE_KEY } from './application-settings.reducer';

const getApplicationSettingsState = createFeatureSelector<ApplicationSettingsState>(APPLICATION_SETTINGS__FEATURE_KEY);

export const applicationSettingsQuery = {};
