import { createReducer, on } from '@ngrx/store';
import { TakeoffPricing } from 'libs/hcui/takeoff/shared/model/src/lib/takeoff-pricing.model';
import * as SharedTakeoffAction from '../shared-takeoff.actions';
import * as TakeoffPricingActions from './takeoff-pricing.actions';
import * as TakeoffMeasureAction from '../takeoff-measure/takeoff-measure.actions';

export interface TakeoffPricingState extends TakeoffPricing {}

export const initialPricingState: TakeoffPricingState = {
  price: 0,
  priceQuantity: 1,
  priceTotal: 0,
};

export const takeoffPricingReducer = createReducer<TakeoffPricingState>(
  initialPricingState,
  on(
    TakeoffMeasureAction.takeoffCountCleared,
    TakeoffMeasureAction.measureTypeSelected,
    TakeoffMeasureAction.takeoffLengthCleared,
    (state) => ({
      ...state,
      priceTotal: 0,
    })
  ),

  on(SharedTakeoffAction.takeoffPriceCalculated, (state, action) => ({
    ...state,
    priceTotal: action.priceTotal,
  })),
  on(SharedTakeoffAction.takeoffPriceLoaded, (state, action) => {
    return {
      ...state,
      price: action.price || 0,
      priceQuantity: action.priceQuantity || 1,
      priceTotal: 0,
    };
  }),
  on(SharedTakeoffAction.takeoffContentLoading, (state, action) => ({
    ...initialPricingState,
  })),
  on(SharedTakeoffAction.takeoffPriceAndLaborCalculated, (state, action) => ({
    ...state,
    price: action.price,
    priceQuantity: action.priceQuantity || 1,
    priceTotal: action.priceTotal
  })),
  on(TakeoffPricingActions.takeoffPriceUpdated, (state, action) => ({
    ...state,
    price: action.price,
  })),
  on(TakeoffPricingActions.takeoffPriceQuantityUpdated, (state, action) => ({
    ...state,
    priceQuantity: action.priceQuantity,
  })),
  on(TakeoffPricingActions.takeoffPriceCleared, (state, action) => ({
    ...state,
    price: 0,
    priceTotal: 0
  })),
  on(TakeoffPricingActions.takeoffPriceQuantityCleared, (state, action) => ({
    ...state,
    priceQuantity: 1,
  }))
);
