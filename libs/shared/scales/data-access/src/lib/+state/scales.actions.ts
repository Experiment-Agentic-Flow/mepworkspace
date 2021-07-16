import { createAction, union } from '@ngrx/store';
import { Scales } from "@hcworkspace/data-models/estimate-models";

export const loadScales = createAction(
    '[Scales] Load Scales'
);
  
  export const loadScalesSuccess = createAction(
    '[Scales] Load Scales Success',
    (payload: Scales) => ({payload})
  );
  
  export const loadScalesError = createAction(
    '[Scales] Load Scales  Error'
  );

  const allScalesActions = union({
    loadScales,
    loadScalesSuccess,
    loadScalesError,
  });
  
  export type ScalesActionsUnion = typeof allScalesActions;