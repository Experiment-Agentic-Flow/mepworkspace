import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { createAction, props } from '@ngrx/store';

export const showSanitizedContent = createAction('[Content List Management] Show sanitized content');

export const clearSanitizedView = createAction('[Content List Management] Clear sanitized view');

export const clearSanitizedViewSuccess = createAction(
  '[Content List Management] Clear sanitized view success',
  props<{ loadedLists: ContentList[] }>()
);

export const clearSanitizedViewFailure = createAction('[Content List Management] Clear sanitized view failure');
