/**
 * These following actions are broadcast / published but never consumed by this library
 * This adheres to a public / private model that maintains a uni-directional flow of data into and out of the library
 * By publishing internal actions we would run the risk of external libraries being able to accidently update state that
 * was not intended to be exposed to external consumers.
 *
 * Actions that we want to expose to consumers in order to modify state should be declared explicility as part of the public_api
 **/
import { createAction, props } from '@ngrx/store';

export const takeoffCountChanged = createAction(
  '[Shared Takeoff Broadcast] Takeoff Count Changed',
  props<{ updatedValue: number }>()
);

export const takeoffLengthChanged = createAction(
  '[Shared Takeoff Broadcast] Takeoff Length Changed',
  props<{ updatedValue: number }>()
);

export const takeoffPriceChanged = createAction(
  '[Shared Takeoff Broadcast] Takeoff Price Changed',
  props<{ updatedValue: number }>()
);

export const takeoffPriceQuantityChanged = createAction(
  '[Shared Takeoff Broadcast] Takeoff Price Quantity Changed',
  props<{ updatedValue: number }>()
);

export const takeoffPriceCleared = createAction(
  '[Shared Takeoff Broadcast] Takeoff Price Cleared',
);

export const takeoffPriceQuantityCleared = createAction(
  '[Shared Takeoff Broadcast] Takeoff Price Quantity Cleared',
);
export const takeoffLaborChanged = createAction(
  '[Shared Takeoff Broadcast] Takeoff Labor Changed',
  props<{ updatedValue: number }>()
);

export const takeoffLaborUnitChanged = createAction(
  '[Shared Takeoff Broadcast] Takeoff Labor Unit Changed',
  props<{ updatedValue: number }>()
);

export const takeoffLaborCleared = createAction('[Shared Takeoff Broadcast] Takeoff Labor Cleared');

export const takeoffLaborUnitCleared = createAction('[Shared Takeoff Broadcast] Takeoff Labor Unit Cleared');

export const broadcastEvents = {
  takeoffCountChanged,
  takeoffLengthChanged,
  takeoffPriceChanged,
  takeoffPriceQuantityChanged,
  takeoffPriceCleared,
  takeoffPriceQuantityCleared,
  takeoffLaborChanged,
  takeoffLaborUnitChanged,
  takeoffLaborCleared,
  takeoffLaborUnitCleared
};
