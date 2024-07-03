import { CustomTopazData } from "@hcworkspace/shared/content/list-management/model";
import { createAction, props } from "@ngrx/store";

export const loadCustomData = createAction(
  '[Trimble Content Explorer] Load Custom Data',
  props<{ topazIds: string[] }>()
);

export const loadCustomDataSuccess = createAction(
  '[Trimble Content Explorer] Load Custom Data Success',
  props<{ customData: any[] }>()
);

export const loadCustomDataFailure = createAction(
  '[Trimble Content Explorer] Load Custom Data Failure',
  props<{ error: any }>()
);

export const saveCustomData = createAction(
  '[Trimble Content Explorer] Save Custom Data',
  props<{ customData: string[] }>()
);

export const saveCustomDataSuccess = createAction(
  '[Trimble Content Explorer] Save Custom Data Success',
  props<{ customData: CustomTopazData }>()
);

export const saveCustomDataFailure = createAction(
  '[Trimble Content Explorer] Save Custom Data Failure',
  props<{ error: any }>()
);
