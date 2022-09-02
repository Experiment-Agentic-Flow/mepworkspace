import * as LuckinsActions from './luckins.actions';
import { createReducer, on, Action } from '@ngrx/store';
import { PriceUpdateStatus } from '../models/price-update-status';
import { LuckinsItemPriceUpdate } from '../models/luckins-item-price-update';

export const LUCKINS_FEATURE_KEY = 'luckins';

export interface LuckinsPartialState {
  readonly [LUCKINS_FEATURE_KEY]: LuckinsState;
}

export interface LuckinsState {
  priceUpdatesLoaded: boolean;
  priceUpdates: LuckinsItemPriceUpdate[];
  priceUpdateStatus: PriceUpdateStatus;
}

export const initialState: LuckinsState = {
  priceUpdatesLoaded: false,
  priceUpdates: [],
  priceUpdateStatus: PriceUpdateStatus.Undefined,
};

export const luckinsReducer = createReducer(
  initialState,
  on(LuckinsActions.checkForPriceUpdates, (state) => ({
    ...state,
    priceUpdatesLoaded: false,
    priceUpdates: [],
  })),
  on(LuckinsActions.priceUpdatesLoaded, (state, action) => ({
    ...state,
    priceUpdatesLoaded: true,
    priceUpdates: action.payload,
  })),
  on(LuckinsActions.applyPriceUpdate, (state) => ({
    ...state,
    priceUpdateStatus: PriceUpdateStatus.Pending,
  })),
  on(LuckinsActions.applyPriceUpdateSuccess, (state) => ({
    ...state,
    priceUpdateStatus: PriceUpdateStatus.Success,
  })),
  on(LuckinsActions.applyPriceUpdateFailed, (state) => ({
    ...state,
    priceUpdateStatus: PriceUpdateStatus.Failed,
  })),
  on(LuckinsActions.cancelCheckForPriceUpdates, (state) => ({
    ...state,
    priceUpdateStatus: PriceUpdateStatus.Undefined,
  }))
);

//NgRx 8 syntax for creating reducers: https://ngrx.io/guide/store/reducers#creating-the-reducer-function
export function reducer(state: LuckinsState | undefined, action: Action) {
  return luckinsReducer(state, action);
}
