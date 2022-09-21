import { createAction, props } from '@ngrx/store';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';

export const loadApplicationSettings = createAction('[ApplicationSettings] Load ApplicationSettings');

export const saveApplicationWbsForest = createAction(
  '[ApplicationSettings] Save Application Wbs Forest',
  props<{ applicationSettings: ApplicationSettings }>()
);

export const saveApplicationWbsForestSuccess = createAction(
  '[ApplicationSettings] Save Application Wbs Forest Success',
  props<{ applicationSettings: ApplicationSettings }>()
);

export const saveApplicationWbsForestFailure = createAction(
  '[ApplicationSettings] Save Application Wbs Forest Failure',
  props<{ error: any }>()
);


