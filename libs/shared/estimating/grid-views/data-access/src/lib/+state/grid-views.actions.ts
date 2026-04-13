import { View } from '@hcworkspace/shared/estimating/grid-views/model';
import { createAction, props } from '@ngrx/store';

export const showCreateViewDialog = createAction('[GridViews] Show Create View Dialog', props<{ show: boolean }>());

export const saveGridView = createAction('[GridViews] Save Grid View', props<{ view: View }>());

export const saveGridViewSuccess = createAction(
  '[GridViews] Save Grid View Success',
  props<{ view: View }>()
);

export const saveGridViewFailure = createAction(
  '[GridViews] Save Grid View Failure',
  props<{ error: any }>()
);

export const getAllGridViews = createAction('[GridViews] Get All Grid Views');

export const getAllGridViewsSuccess = createAction(
  '[GridViews] Get All Grid Views Success',
  props<{ views: View[] }>()
);

export const getAllGridViewsFailure = createAction(
  '[GridViews] Get All Grid Views Failure',
  props<{ error: any }>()
);

export const getGridViewById = createAction('[GridViews] Get Grid View By Id', props<{ id: string }>());

export const getGridViewByIdSuccess = createAction(
  '[GridViews] Get Grid View By Id Success',
  props<{ view: View }>()
);

export const getGridViewByIdFailure = createAction(
  '[GridViews] Get Grid View By Id Failure',
  props<{ error: any }>()
);

export const updateGridView = createAction(
  '[GridViews] Update Grid View',
  props<{ id: string; propertyPath: string; value: any }>()
);

export const updateGridViewSuccess = createAction(
  '[GridViews] Update Grid View Success',
  props<{ view: View }>()
);

export const updateGridViewFailure = createAction(
  '[GridViews] Update Grid View Failure',
  props<{ error: any }>()
);

export const deleteGridView = createAction('[GridViews] Delete Grid View', props<{ id: string }>());

export const deleteGridViewSuccess = createAction(
  '[GridViews] Delete Grid View Success',
  props<{ deletedView: View }>()
);

export const deleteGridViewFailure = createAction(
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
