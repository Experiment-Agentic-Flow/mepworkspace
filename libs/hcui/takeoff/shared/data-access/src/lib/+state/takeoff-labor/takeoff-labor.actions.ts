import { createAction, props } from '@ngrx/store';

// The actions declared within this file are to be dispatched exclusively by the TakeoffLaborComponent via the TakeoffLaborFacade
// No other component or part of the system should be allowed dispatch these actions.
// They should be scoped using suffix [Shared Takeoff Labor]

export const updateLabor = createAction('[Shared Takeoff Labor] Update Labor', props<{ labor: number }>());

export const updateLaborUnit = createAction('[Shared Takeoff Labor] Update Labor Unit', props<{ laborUnit: number }>());

export const laborCleared = createAction('[Shared Takeoff Labor] Labor Cleared', props<{ labor: number }>());

export const laborUnitCleared = createAction('[Shared Takeoff Labor] Labor Unit Cleared', props<{ laborUnit: number }>());
