import { createAction, props } from '@ngrx/store';

// The actions declared within this file are to be dispatched exclusively by the TakeoffLaborComponent via the TakeoffLaborFacade
// No other component or part of the system should be allowed dispatch these actions.
// They should be scoped using suffix [Core Takeoff Labor]

export const laborHoursUpdated = createAction('[Core Takeoff Labor] Labor Hours Updated', props<{ labor: number }>());

export const laborQuantityUpdated = createAction(
  '[Core Takeoff Labor] Labor Quantity Updated',
  props<{ laborUnit: number }>()
);

export const laborHoursCleared = createAction('[Core Takeoff Labor] Labor Hours Cleared');

export const laborQuantityCleared = createAction('[Core Takeoff Labor] Labor Quantity Cleared');
