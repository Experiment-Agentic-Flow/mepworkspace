import { View } from '@hcworkspace/shared/estimating/grid-views/model';
import { createAction, props } from '@ngrx/store';

export const showCreateViewDialog = createAction('[GridViews] Show Create View Dialog', props<{ show: boolean }>());

export const saveMepGridView = createAction('[GridViews] Save Grid View', props<{ view: View }>());

export const saveMepGridViewSuccess = createAction(
  '[GridViews] Save Grid View Success',
  props<{ view: View }>()
);

export const saveMepGridViewFailure = createAction(
  '[GridViews] Save Grid View Failure',
  props<{ error: any }>()
);

export const getAllMepGridViews = createAction('[GridViews] Get All Grid Views', props<{ groupKey: string }>());

export const getAllMepGridViewsSuccess = createAction(
  '[GridViews] Get All Grid Views Success',
  props<{ views: View[] }>()
);

export const getAllMepGridViewsFailure = createAction(
  '[GridViews] Get All Grid Views Failure',
  props<{ error: any }>()
);

export const getMepGridViewById = createAction('[GridViews] Get Grid View By Id', props<{ id: string }>());

export const getMepGridViewByIdSuccess = createAction(
  '[GridViews] Get Grid View By Id Success',
  props<{ view: View }>()
);

export const getMepGridViewByIdFailure = createAction(
  '[GridViews] Get Grid View By Id Failure',
  props<{ error: any }>()
);

export const updateMepGridView = createAction(
  '[GridViews] Update Grid View',
  props<{ id: string; propertyPath: string; value: any }>()
);

export const updateMepGridViewSuccess = createAction(
  '[GridViews] Update Grid View Success',
  props<{ view: View }>()
);

export const updateMepGridViewFailure = createAction(
  '[GridViews] Update Grid View Failure',
  props<{ error: any }>()
);

export const deleteMepGridView = createAction('[GridViews] Delete Grid View', props<{ id: string }>());

export const deleteMepGridViewSuccess = createAction(
  '[GridViews] Delete Grid View Success',
  props<{ deletedView: View }>()
);

export const deleteMepGridViewFailure = createAction(
  '[GridViews] Delete Grid View Failure',
  props<{ error: any }>()
);

export const setSelectedView = createAction('[GridViews] Set Selected View', props<{ view: View }>());

export const checkAppSettingsGroupExists = createAction(
  '[GridViews] Check Application Settings Group Exists'
);

export const applicationSettingsGroupCheckSuccess = createAction(
  '[GridViews] Application Settings Group Check Success',
  props<{ isExists: boolean }>()
);
export const applicationSettingsGroupCheckFailure = createAction(
  '[GridViews] Application Settings Group Check Failure',
  props<{ error: any }>()
);

export const setIsGridUpdated = createAction('[GridViews] Set IsGridUpdated', props<{ isUpdated: boolean }>());

export const setDefaultView = createAction('[GridViews] Set Default View', props<{ defaultView: View }>());
