import { createAction, props } from '@ngrx/store';

// The actions declared within this file are to be dispatched exclusively by the TakeoffPricingComponent via the TakeoffPricingFacade
// No other component or part of the system should be allowed dispatch these actions.
// They should be scoped using suffix [Core Takeoff Pricing]

export const priceUpdated = createAction('[Core Takeoff Pricing] Price Updated', props<{ price: number }>());

export const priceCleared = createAction('[Core Takeoff Pricing] Price Cleared');

export const priceQuantityUpdated = createAction(
  '[Core Takeoff Pricing] Price Quantity Updated',
  props<{ priceQuantity: number }>()
);

export const priceQuantityCleared = createAction('[Core Takeoff Pricing] Price Quantity Cleared');
