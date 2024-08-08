import { createReducer, on } from '@ngrx/store';
import { TakeoffPricing } from '@hcworkspace/hcui/takeoff/core/model';
import * as CoreTakeoffAction from '../core-takeoff.actions';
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
    TakeoffMeasureAction.countCleared,
    TakeoffMeasureAction.measureTypeSelected,
    TakeoffMeasureAction.lengthCleared,
    (state) => ({
      ...state,
      priceTotal: 0,
    })
  ),

  on(CoreTakeoffAction.priceTotalCalculated, (state, action) => ({
    ...state,
    priceTotal: action.priceTotal,
  })),
  on(CoreTakeoffAction.pricingLoaded, (state, action) => {
    return {
      ...state,
      price: action.price || 0,
      priceQuantity: action.priceQuantity || 1,
      priceTotal: 0,
      // priceOrigin: action.priceOrigin,
      // discountMultiplier: action.discountMultiplier || 1,
      // netPrice: action.netPrice || action.price || 0,
    };
  }),
  on(CoreTakeoffAction.contentLoading, (state, action) => ({
    ...initialPricingState,
  })),
  on(CoreTakeoffAction.priceAndLaborCalculated, (state, action) => ({
    ...state,
    price: action.price,
    priceQuantity: action.priceQuantity || 1,
    priceTotal: action.priceTotal,
  })),
  on(TakeoffPricingActions.priceUpdated, (state, action) => ({
    ...state,
    price: action.price,
  })),
  on(TakeoffPricingActions.priceQuantityUpdated, (state, action) => ({
    ...state,
    priceQuantity: action.priceQuantity,
  })),
  on(TakeoffPricingActions.priceCleared, (state, action) => ({
    ...state,
    price: 0,
    priceTotal: 0,
  })),
  on(TakeoffPricingActions.priceQuantityCleared, (state, action) => ({
    ...state,
    priceQuantity: 1,
  }))
);
