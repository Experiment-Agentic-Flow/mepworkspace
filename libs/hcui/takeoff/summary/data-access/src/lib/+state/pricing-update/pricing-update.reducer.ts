import { Action, createReducer, on } from '@ngrx/store';
import * as PricingUpdateActions from './pricing-update.actions';
import { PricingSource } from '../../models/pricing-source';

export const PRICING_UPDATE_KEY = 'pricingUpdate';

export interface PricingUpdateState {
  pricingUpdateStatus: { progress: number; progressText: string };
  signalRConnected: boolean;
}

export interface PricingUpdatePartialState {
  readonly [PRICING_UPDATE_KEY]: PricingUpdateState;
}

export const initialState: PricingUpdateState = {
  pricingUpdateStatus: { progress: 0, progressText: '' },
  signalRConnected: false,
};

const pricingUpdateReducer = createReducer(
  initialState,
  on(PricingUpdateActions.pricingUpdateConnected, (state) => ({
    ...state,
    signalRConnected: true,
  })),
  on(PricingUpdateActions.pricingUpdateDisconnected, (state) => ({
    ...state,
    signalRConnected: false,
  })),
  on(PricingUpdateActions.createPricingUpdateConnection, (state) => ({
    ...state,
    pricingUpdateStatus: { progress: 0, progressText: '' },
  })),
  on(PricingUpdateActions.applyPricingUpdates, (state) => ({
    ...state,
    pricingUpdateStatus: { progress: 0, progressText: '' },
  })),
  on(PricingUpdateActions.checkingPrices, (state, { pricingSource }) => ({
    ...state,
    pricingUpdateStatus: {
      progress: pricingSource === PricingSource.Manufacturer ? 15 : 50,
      progressText: 'CheckingPrices',
    },
  })),
  on(PricingUpdateActions.applyingPrices, (state, { pricingSource }) => ({
    ...state,
    pricingUpdateStatus: {
      progress: pricingSource === PricingSource.Manufacturer ? 30 : 70,
      progressText: 'ApplyingPrices',
    },
  })),
  on(PricingUpdateActions.pricingUpdateCompleted, (state) => ({
    ...state,
    pricingUpdateStatus: { progress: 100, progressText: 'PricingUpdateCompleted' },
  })),
  on(PricingUpdateActions.pricingUpdateFailed, (state) => ({
    ...state,
    pricingUpdateStatus: {
      progress: state.pricingUpdateStatus.progress,
      progressText: 'PricingUpdateFailed',
    },
  }))
);

export function reducer(state: PricingUpdateState | undefined, action: Action) {
  return pricingUpdateReducer(state, action);
}
