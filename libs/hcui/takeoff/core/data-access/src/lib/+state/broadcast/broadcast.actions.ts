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
  '[Core Takeoff Broadcast] Count Changed',
  props<{ updatedValue: number }>()
);

export const takeoffLengthChanged = createAction(
  '[Core Takeoff Broadcast] Length Changed',
  props<{ updatedValue: number }>()
);

export const takeoffPriceChanged = createAction(
  '[Core Takeoff Broadcast] Price Changed',
  props<{ updatedValue: number }>()
);

export const takeoffPriceQuantityChanged = createAction(
  '[Core Takeoff Broadcast] Price Quantity Changed',
  props<{ updatedValue: number }>()
);

export const takeoffPriceCleared = createAction('[Core Takeoff Broadcast] Price Cleared');

export const takeoffPriceQuantityCleared = createAction('[Core Takeoff Broadcast] Price Quantity Cleared');

export const takeoffLaborChanged = createAction(
  '[Core Takeoff Broadcast] Takeoff Labor Changed',
  props<{ updatedValue: number }>()
);

export const takeoffLaborUnitChanged = createAction(
  '[Core Takeoff Broadcast] Labor Unit Changed',
  props<{ updatedValue: number }>()
);

export const takeoffLaborCleared = createAction('[Core Takeoff Broadcast] Labor Hours Cleared');

export const takeoffLaborUnitCleared = createAction('[Core Takeoff Broadcast] Labor Unit Cleared');
