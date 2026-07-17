import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { createAction, props } from '@ngrx/store';

export const showSanitizedContent = createAction('[Content List Management] Show sanitized content');

export const showOrderedContent = createAction('[Content List Management] Show ordered content');

export const clearSanitizedView = createAction('[Content List Management] Clear sanitized view');

export const acceptAllSanitizedItems = createAction('[Content List Management] Accept All Sanitized Items');

export const acceptAllSanitizedItemsSuccess = createAction(
  '[Content List Management] Accept All Sanitized Items Success'
);

export const acceptAllSanitizedItemsFailure = createAction(
  '[Content List Management] Accept All Sanitized Items Failure'
);
