import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { createAction, props } from '@ngrx/store';

// The actions declared within this file are to be dispatched exclusively by the TakeoffMeasureComponent via the TakeoffMeasureFacade
// No other component or part of the system should be allowed dispatch these actions.
// They should be scoped using suffix [Core Takeoff Measure]

export const countUpdated = createAction('[Core Takeoff Measure] Count Updated', props<{ quantity: number }>());

export const lengthUpdated = createAction(
  '[Core Takeoff Measure] Length Updated',
  props<{ quantity: number }>()
);

export const parallelRunsUpdated = createAction(
  '[Core Takeoff Measure] Parallel Runs Updated',
  props<{ parallelRuns: number }>()
);

export const countCleared = createAction('[Core Takeoff Measure] Count Cleared');

export const lengthCleared = createAction('[Core Takeoff Measure] Length Cleared');

export const measureTypeSelected = createAction(
  '[Core Takeoff Measure] Measure Type Selected',
  props<{ measureType: ItemMeasureType }>()
);
