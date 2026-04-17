import { createAction, props } from '@ngrx/store';
import { SettingsResponse } from '../services/settings.service';

export const getSettings = createAction('[FabSettings] Get Settings');

export const getSettingsSuccess = createAction(
  '[FabSettings] Get Settings Success',
  props<{ workshops: string[]; response: SettingsResponse }>()
);

export const getSettingsFailure = createAction('[FabSettings] Get Settings Failure', props<{ error: unknown }>());
