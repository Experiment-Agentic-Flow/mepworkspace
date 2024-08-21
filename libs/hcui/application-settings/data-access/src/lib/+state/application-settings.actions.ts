import { createAction, props } from '@ngrx/store';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';

export const updateApplicationForWbs = createAction(
  '[HCUI ApplicationSettings] Update Application For Wbs',
  props<{ applicationSettings: ApplicationSettings }>()
);

export const updateApplicationForWbsSuccess = createAction(
  '[HCUI ApplicationSettings] Update Application For Wbs Success',
  props<{ applicationSettings: ApplicationSettings }>()
);

export const updateApplicationForWbsFailure = createAction(
  '[HCUI ApplicationSettings] Update Application For Wbs Failure',
  props<{ error: any }>()
);
