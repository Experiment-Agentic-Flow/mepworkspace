import { createAction, props } from '@ngrx/store';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';

export const loadApplicationSettings = createAction('[ApplicationSettings] Load ApplicationSettings');

export const saveApplicationWbsForest = createAction(
  '[HCUI ApplicationSettings] Save Application Wbs Forest',
  props<{ applicationSettings: ApplicationSettings }>()
);

export const saveApplicationWbsForestSuccess = createAction(
  '[HCUI ApplicationSettings] Save Application Wbs Forest Success',
  props<{ applicationSettings: ApplicationSettings }>()
);

export const saveApplicationWbsForestFailure = createAction(
  '[HCUI ApplicationSettings] Save Application Wbs Forest Failure',
  props<{ error: any }>()
);


