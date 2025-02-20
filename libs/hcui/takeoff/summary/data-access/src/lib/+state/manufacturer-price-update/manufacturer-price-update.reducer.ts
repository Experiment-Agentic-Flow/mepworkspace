import { Action, createReducer, on } from '@ngrx/store';
import * as ManufacturerPriceUpdateActions from './manufacturer-price-update.actions';

export const MANUFACTURER_PRICE_UPDATE_KEY = 'manufacturerPriceUpdate';

export interface ManufacturerPriceUpdateState {
  pricingUpdateStatus: { progress: number; progressText: string };
  signalRConnected: boolean;
}

export interface ManufacturerPriceUpdatePartialState {
  readonly [MANUFACTURER_PRICE_UPDATE_KEY]: ManufacturerPriceUpdateState;
}

export const initialState: ManufacturerPriceUpdateState = {
  pricingUpdateStatus: undefined,
  signalRConnected: false,
};

const manufacturerPriceUpdateReducer = createReducer(
  initialState,
  on(ManufacturerPriceUpdateActions.manufacturerPricingUpdateConnected, (state) => ({
    ...state,
    signalRConnected: true,
  })),
  on(ManufacturerPriceUpdateActions.manufacturerPricingUpdateDisconnected, (state) => ({
    ...state,
    signalRConnected: false,
  })),
  on(
    ManufacturerPriceUpdateActions.createManufacturerPriceUpdateConnection,
    ManufacturerPriceUpdateActions.manufacturerPricingUpdate,
    (state) => ({
      ...state,
      pricingUpdateStatus: { progress: 0, progressText: '' },
    })
  ),
  on(ManufacturerPriceUpdateActions.checkingPrices, (state) => ({
    ...state,
    pricingUpdateStatus: { progress: 30, progressText: 'CheckingPrices' },
  })),
  on(ManufacturerPriceUpdateActions.retrievingEstimateLineItems, (state) => ({
    ...state,
    pricingUpdateStatus: { progress: 50, progressText: 'CheckingPrices' },
  })),
  on(ManufacturerPriceUpdateActions.applyingPrices, (state) => ({
    ...state,
    pricingUpdateStatus: { progress: 70, progressText: 'ApplyingPrices' },
  })),
  on(ManufacturerPriceUpdateActions.pricingUpdateCompleted, (state) => ({
    ...state,
    pricingUpdateStatus: { progress: 100, progressText: 'PricingUpdateCompleted' },
  })),
  on(ManufacturerPriceUpdateActions.pricingUpdateFailed, (state) => ({
    ...state,
    pricingUpdateStatus: {
      progress: state.pricingUpdateStatus.progress,
      progressText: 'PricingUpdateFailed',
    },
  }))
);

export function reducer(state: ManufacturerPriceUpdateState | undefined, action: Action) {
  return manufacturerPriceUpdateReducer(state, action);
}
