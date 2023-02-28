import { createAction, props } from "@ngrx/store";

export const takeoffPriceLoaded = createAction(
  '[Shared Takeoff] Takeoff Price Loaded',
  props<{ price: number; priceQuantity: number }>()
);

export const takeoffPriceCalculated = createAction(
  '[Shared Takeoff] Takeoff Price Calculated',
  props<{ priceTotal: number }>()
);
