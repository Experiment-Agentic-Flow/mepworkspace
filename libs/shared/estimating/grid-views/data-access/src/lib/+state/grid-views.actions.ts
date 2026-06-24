import { View } from '@hcworkspace/shared/estimating/grid-views/model';
import { createAction, props } from '@ngrx/store';

// ── Dialog ───────────────────────────────────────────────────────────────────
export const showCreateViewDialog = createAction('[GridViews] Show Create View Dialog', props<{ show: boolean }>());

// ── Load ─────────────────────────────────────────────────────────────────────
export const getAllGridViews = createAction('[GridViews] Get All Grid Views', props<{ gridId?: string }>());
export const getAllGridViewsSuccess = createAction(
  '[GridViews] Get All Grid Views Success',
  props<{ gridId?: string; views: View[] }>()
);
export const getAllGridViewsFailure = createAction(
  '[GridViews] Get All Grid Views Failure',
  props<{ gridId?: string; error: any }>()
);

// ── Save ─────────────────────────────────────────────────────────────────────
export const saveGridView = createAction('[GridViews] Save Grid View', props<{ gridId?: string; view: View }>());
export const saveGridViewSuccess = createAction(
  '[GridViews] Save Grid View Success',
  props<{ gridId?: string; view: View }>()
);
export const saveGridViewFailure = createAction(
  '[GridViews] Save Grid View Failure',
  props<{ gridId?: string; error: any }>()
);

// ── Get by ID ─────────────────────────────────────────────────────────────────
export const getGridViewById = createAction(
  '[GridViews] Get Grid View By Id',
  props<{ gridId?: string; id: string }>()
);
export const getGridViewByIdSuccess = createAction(
  '[GridViews] Get Grid View By Id Success',
  props<{ gridId?: string; view: View }>()
);
export const getGridViewByIdFailure = createAction(
  '[GridViews] Get Grid View By Id Failure',
  props<{ gridId?: string; error: any }>()
);

// ── Update ────────────────────────────────────────────────────────────────────
export const updateGridView = createAction(
  '[GridViews] Update Grid View',
  props<{ gridId?: string; id: string; propertyPath: string; value: any }>()
);
export const updateGridViewSuccess = createAction(
  '[GridViews] Update Grid View Success',
  props<{ gridId?: string; view: View }>()
);
export const updateGridViewFailure = createAction(
  '[GridViews] Update Grid View Failure',
  props<{ gridId?: string; error: any }>()
);

// ── Delete ────────────────────────────────────────────────────────────────────
export const deleteGridView = createAction('[GridViews] Delete Grid View', props<{ gridId?: string; id: string }>());
export const deleteGridViewSuccess = createAction(
  '[GridViews] Delete Grid View Success',
  props<{ gridId?: string; deletedView: View }>()
);
export const deleteGridViewFailure = createAction(
  '[GridViews] Delete Grid View Failure',
  props<{ gridId?: string; error: any }>()
);

// ── Selection ─────────────────────────────────────────────────────────────────
export const setSelectedView = createAction('[GridViews] Set Selected View', props<{ gridId?: string; view: View }>());

// ── App Settings Group Check ──────────────────────────────────────────────────
export const checkAppSettingsGroupExists = createAction(
  '[GridViews] Check Application Settings Group Exists',
  props<{ gridId?: string }>()
);
export const applicationSettingsGroupCheckSuccess = createAction(
  '[GridViews] Application Settings Group Check Success',
  props<{ gridId?: string; isExists: boolean }>()
);
export const applicationSettingsGroupCheckFailure = createAction(
  '[GridViews] Application Settings Group Check Failure',
  props<{ gridId?: string; error: any }>()
);

// ── Misc ──────────────────────────────────────────────────────────────────────
export const setIsGridUpdated = createAction(
  '[GridViews] Set IsGridUpdated',
  props<{ gridId?: string; isUpdated: boolean }>()
);
export const setDefaultView = createAction(
  '[GridViews] Set Default View',
  props<{ gridId?: string; defaultView: View }>()
);
