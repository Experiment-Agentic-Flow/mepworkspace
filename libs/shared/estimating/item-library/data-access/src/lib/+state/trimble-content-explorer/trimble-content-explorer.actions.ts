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
