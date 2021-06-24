import { createAction, props } from '@ngrx/store';
import { SharedSettingsDataAccessEntity } from './shared-settings-data-access.models';

export const loadSharedSettingsDataAccess = createAction('[SharedSettingsDataAccess] Load SharedSettingsDataAccess');

export const loadSharedSettingsDataAccessSuccess = createAction(
  '[SharedSettingsDataAccess] Load SharedSettingsDataAccess Success',
  props<{ sharedSettingsDataAccess: SharedSettingsDataAccessEntity[] }>()
);

export const loadSharedSettingsDataAccessFailure = createAction(
  '[SharedSettingsDataAccess] Load SharedSettingsDataAccess Failure',
  props<{ error: any }>()
);
