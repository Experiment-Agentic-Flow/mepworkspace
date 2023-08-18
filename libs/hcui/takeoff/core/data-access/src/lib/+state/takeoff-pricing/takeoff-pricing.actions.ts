import { createAction, props } from '@ngrx/store';

// The actions declared within this file are to be dispatched exclusively by the TakeoffPricingComponent via the TakeoffPricingFacade
// No other component or part of the system should be allowed dispatch these actions.
// They should be scoped using suffix [Shared Takeoff Pricing]

export const takeoffPriceUpdated = createAction('[Shared Takeoff Pricing] Update Price', props<{ price: number }>());

export const takeoffPriceCleared = createAction('[Shared Takeoff Pricing] Clear Price');

export const takeoffPriceQuantityUpdated = createAction(
  '[Shared Takeoff Pricing] Update Price Quantity',
  props<{ priceQuantity: number }>()
);

export const takeoffPriceQuantityCleared = createAction('[Shared Takeoff Pricing] Clear Price Quantity');
