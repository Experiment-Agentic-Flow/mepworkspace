import { View } from '@hcworkspace/shared/views/model';
import { createAction, props } from '@ngrx/store';

export const loadViews = createAction('[Views Page] Load Views', props<{estimateJobId: string }>());

export const loadViewsSuccess = createAction('[Views/API] Load Views Success', props<{ views: View[] }>());

export const loadViewsFailure = createAction('[Views/API] Load Views Failure');

export const createView = createAction('[Views] Create View', props<{ view: View }>());

export const createViewSuccess = createAction('[Views] Create View Success', props<{ view: View }>());

export const createViewFailure = createAction('[Views] Create View Failure');
