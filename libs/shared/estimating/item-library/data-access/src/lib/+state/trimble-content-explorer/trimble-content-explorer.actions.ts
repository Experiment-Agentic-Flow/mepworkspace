import { createAction, props } from "@ngrx/store";

export const getCustomData = createAction(
  '[Trimble Content Explorer] Get Custom Data',
  props<{ topazIds: string[] }>()
);

export const getCustomDataSuccess = createAction(
  '[Trimble Content Explorer] Get Custom Data Success',
  props<{ customData: any[] }>()
);

export const getCustomDataFailure = createAction(
  '[Trimble Content Explorer] Get Custom Data Failure',
  props<{ error: any }>()
);
