import { createAction, props } from '@ngrx/store';

// The actions declared within this file are to be dispatched exclusively by the TakeoffSizeComponent via the TakeoffSizeFacade
// No other component or part of the system should be allowed dispatch these actions.
// They should be scoped using suffix [Shared Takeoff Size]

export const takeoffFirstSizeUpdated = createAction(
  '[Shared Takeoff First Size] First Size Updated',
  props<{ size: string }>()
);
export const takeoffSecondSizeUpdated = createAction(
  '[Shared Takeoff Second Size] Second Size Updated',
  props<{ size: string }>()
);
export const takeoffThirdSizeUpdated = createAction(
  '[Shared Takeoff Third Size] Third Size Updated',
  props<{ size: string }>()
);
