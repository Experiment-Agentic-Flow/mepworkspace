import { View } from '@hcworkspace/livecount/mep-grid-views/model';
import { createAction, props } from '@ngrx/store';

export const showCreateViewDialog = createAction(
  '[MepGridViews] Show Create View Dialog',
  props<{ show: boolean }>()
);

export const saveMepGridView = createAction(
  '[MepGridViews] Save Mep Grid View',
  props<{ groupKey: string; view: View }>()
);

export const saveMepGridViewSuccess = createAction(
  '[MepGridViews] Save Mep Grid View Success',
  props<{ view: View }>()
);

export const saveMepGridViewFailure = createAction(
  '[MepGridViews] Save Mep Grid View Failure',
  props<{ error: any }>()
);

export const getAllMepGridViews = createAction('[MepGridViews] Get All Mep Grid Views', props<{ groupKey: string }>());

export const getAllMepGridViewsSuccess = createAction(
  '[MepGridViews] Get All Mep Grid Views Success',
  props<{ views: View[] }>()
);

export const getAllMepGridViewsFailure = createAction(
  '[MepGridViews] Get All Mep Grid Views Failure',
  props<{ error: any }>()
);

export const getMepGridViewById = createAction(
  '[MepGridViews] Get Mep Grid View By Id',
  props<{ groupKey: string; id: string }>()
);

export const getMepGridViewByIdSuccess = createAction(
  '[MepGridViews] Get Mep Grid View By Id Success',
  props<{ view: View }>()
);

export const getMepGridViewByIdFailure = createAction(
  '[MepGridViews] Get Mep Grid View By Id Failure',
  props<{ error: any }>()
);

export const updateMepGridView = createAction(
  '[MepGridViews] Update Mep Grid View',
  props<{ groupKey: string; id: string; propertyPath: string; value: any }>()
);

export const updateMepGridViewSuccess = createAction(
  '[MepGridViews] Update Mep Grid View Success',
  props<{ view: View }>()
);

export const updateMepGridViewFailure = createAction(
  '[MepGridViews] Update Mep Grid View Failure',
  props<{ error: any }>()
);

export const deleteMepGridView = createAction(
  '[MepGridViews] Delete Mep Grid View',
  props<{ groupKey: string; id: string }>()
);

export const deleteMepGridViewSuccess = createAction(
  '[MepGridViews] Delete Mep Grid View Success',
  props<{ deletedView: View }>()
);

export const deleteMepGridViewFailure = createAction(
  '[MepGridViews] Delete Mep Grid View Failure',
  props<{ error: any }>()
);

export const setSelectedView = createAction(
  '[MepGridViews] Set Selected View',
  props<{ view: View }>()
);

export const checkIsApplicationSettingsGroupExists = createAction(
  '[MepGridViews] Check Is Application Settings Group Exists',
  props<{ groupKey: string }>()
);

export const checkIsApplicationSettingsGroupExistsSuccess = createAction(
  '[MepGridViews] Check Is Application Settings Group Exists Success',
  props<{ isExists: boolean }>()
);

export const checkIsApplicationSettingsGroupExistsFailure = createAction(
  '[MepGridViews] Check Is Application Settings Group Exists Failure',
  props<{ error: any }>()
);

export const setIsGridUpdated = createAction(
  '[MepGridViews] Set IsGridUpdated',
  props<{ isUpdated: boolean }>()
);

export const setDefaultView = createAction(
  '[MepGridViews] Set Default View',
  props<{ defaultView: View }>()
);