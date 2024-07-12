import { createAction, props } from '@ngrx/store';

export const getExtendedData = createAction(
  '[Trimble Content Explorer] Get Extended Data',
  props<{ topazIds: string[] }>()
);

export const getExtendedDataSuccess = createAction(
  '[Trimble Content Explorer] Get Extended Data Success',
  props<{ extendedData: any[] }>()
);

export const getExtendedDataFailure = createAction(
  '[Trimble Content Explorer] Get Extended Data Failure',
  props<{ error: any }>()
);
