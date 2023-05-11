import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { createAction, props } from '@ngrx/store';

// The actions declared within this file are to be dispatched exclusively by the TakeoffMeasureComponent via the TakeoffMeasureFacade
// No other component or part of the system should be allowed dispatch these actions.
// They should be scoped using suffix [Shared Takeoff Measure]

export const takeoffCountUpdated = createAction('[Shared Takeoff Measure] Count Updated', props<{ count: number }>());

export const takeoffLengthUpdated = createAction(
  '[Shared Takeoff Measure] Length Updated',
  props<{ length: number }>()
);

export const takeoffCountCleared = createAction('[Shared Takeoff Measure] Count Cleared');

export const takeoffLengthCleared = createAction('[Shared Takeoff Measure] Length Cleared');

export const measureTypeSelected = createAction(
  '[Shared Takeoff Measure] Measure Type Selected',
  props<{ measureType: ItemMeasureType }>()
);
