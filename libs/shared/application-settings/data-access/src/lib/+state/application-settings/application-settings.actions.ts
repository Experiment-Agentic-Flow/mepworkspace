import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { createAction, props } from '@ngrx/store';

export const loadApplicationSettings = createAction('[ApplicationSettings] Load ApplicationSettings');

export const loadApplicationSettingsSuccess = createAction(
  '[ApplicationSettings] Load ApplicationSettings Success',
  props<{ applicationSettings: ApplicationSettings }>()
);

export const loadApplicationSettingsFailure = createAction(
  '[ApplicationSettings] Load ApplicationSettings Failure',
  props<{ error: any }>()
);

export const buildApplicationSettings = createAction(
  '[ApplicationSettings] Build ApplicationSettings',
  props<{ applicationSettings: ApplicationSettings }>()
);

export const saveApplicationSettings = createAction(
  '[ApplicationSettings] Save ApplicationSettings',
  props<{ applicationSettings: ApplicationSettings }>()
);

export const saveApplicationSettingsSuccess = createAction(
  '[ApplicationSettings] Save ApplicationSettings Success',
  props<{ applicationSettings: ApplicationSettings }>()
);

export const saveApplicationWbsForestSuccess = createAction(
  '[ApplicationSettings] Save Application Wbs Settings'
);

export const applicationSettingsFailure = createAction(
  '[ApplicationSettings] Application Settings Failure',
  props<{ error: any }>()
);

export const clearApplicationSettings = createAction('[ApplicationSettings] Clear ApplicationSettings');

export const updateApplicationSettingsLoading = createAction(
  '[ApplicationSettings] Update ApplicationSettings Loading',
  props<{ isApplicationSettingsPending: boolean }>()
);

export const selectRegionForApplicationSettings = createAction(
  '[ApplicationSettings] Select Region For ApplicationSettings',
  props<{ applicationSettings: ApplicationSettings }>()
);
