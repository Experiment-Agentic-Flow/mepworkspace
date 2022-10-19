import { View } from '@hcworkspace/shared/estimating/drawing-views/model';
import { createAction, props } from '@ngrx/store';

export const loadViews = createAction('[Views Page] Load Views', props<{ estimateJobId: string }>());

export const loadViewsSuccess = createAction('[Views/API] Load Views Success', props<{ views: View[] }>());

export const loadViewsFailure = createAction('[Views/API] Load Views Failure');

export const createPinnedView = createAction('[Views] Create Pinned View', props<{ view: View }>());

export const createPinnedViewSuccess = createAction('[Views] Create View Success', props<{ view: View }>());

export const createPinnedViewFailure = createAction('[Views] Create View Failure');

export const createLinkedView = createAction(
  '[Views] Create Linked View',
  props<{ openingLink: View; closingLink: View }>()
);

export const createLinkedViewSuccess = createAction(
  '[Views] Create Linked View Success',
  props<{ linkedViews: View[] }>()
);

export const createLinkedViewFailure = createAction('[Views] Create Linked View Failure');

export const deletePinnedView = createAction('[Views] Delete Pinned View', props<{ view: View }>());

export const deletePinnedViewSuccess = createAction('[Views] Delete Pinned View Success', props<{ viewId: string }>());

export const deletePinnedViewFailure = createAction('[Views] Delete Pinned View Failure');
