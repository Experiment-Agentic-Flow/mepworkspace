/**
 * These following actions are broadcast / published but never consumed by this library
 * This adheres to a public / private model that maintains a uni-directional flow of data into and out of the library
 * By publishing internal actions we would run the risk of external libraries being able to accidently update state that
 * was not intended to be exposed to external consumers.
 *
 * Actions that we want to expose to consumers in order to modify state should be declared explicility as part of the public_api
 **/
import { createAction } from '@ngrx/store';

export const takeoffQuantityChanged = createAction('[Shared Takeoff Broadcast] Takeoff Quantity Changed');

export const takeoffPricingChanged = createAction('[Shared Takeoff Broadcast] Takeoff Pricing Changed');

export const broadcastEvents = {
  takeoffQuantityChanged,
  takeoffPricingChanged,
};
