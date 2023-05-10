import { createAction, props } from '@ngrx/store';

export const updateTakeoffCount = createAction('[Takeoff] Update Takeoff Count', props<{ quantity: number }>());

export const updateTakeoffLength = createAction(
  '[Takeoff] Update Takeoff Length',
  props<{ quantity: number }>()
);

export const commitTakeoff = createAction('[Takeoff] Commit Takeoff');

export const cancelTakeoff = createAction('[Takeoff] Cancel Takeoff');

// Events
// To be dispatched by any of the takeoff library that needs to update the shared takeoff state
export const takeoffContentLoading = createAction(
  '[Takeoff] Content Loading',
  props<{ catalog: string; itemId: string }>()
);
export const takeoffCommitSuccess = createAction('[Takeoff] Takeoff Commit Success');

export const takeoffCommitFailure = createAction('[Takeoff] Takeoff Commit Failure');


export const takeoffPriceLoaded = createAction(
  '[Takeoff] Takeoff Price Loaded',
  props<{ price: number; priceQuantity: number }>()
);

export const takeoffPriceCalculated = createAction(
  '[Takeoff] Takeoff Price Calculated',
  props<{ priceTotal: number }>()
);

export const takeoffLaborLoaded = createAction(
  '[Takeoff] Takeoff Labor Loaded',
  props<{ labor: number; laborQuantity: number }>()
);

export const takeoffLaborCalculated = createAction(
  '[Takeoff] Takeoff Labor Calculated',
  props<{ laborTotal: number }>()
);
