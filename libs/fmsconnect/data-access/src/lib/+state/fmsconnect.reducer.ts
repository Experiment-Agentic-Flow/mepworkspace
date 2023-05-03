import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { createReducer, on, Action } from '@ngrx/store';

import * as FmsconnectActions from './fmsconnect.actions';
import { TokenConfig, ExplorerConfig } from '@hcworkspace/fmsconnect/model';

export const FMSCONNECT_FEATURE_KEY = 'fmsconnect-anywhere';

export interface FmsconnectState {
  tokenConfig: TokenConfig;
  explorerConfig: ExplorerConfig;
}

export const initialState: FmsconnectState = {
  tokenConfig: undefined,
  explorerConfig: undefined,
};

export const fmsconnectReducer = createReducer(
  initialState,
  on(FmsconnectActions.setTokenConfig, (state,action) => ({
    ...state,
    tokenConfig: action.tokenConfig
  })),
  on(FmsconnectActions.setExplorerConfig, (state,action) => ({
    ...state,
    explorerConfig: action.explorerConfig
  })),
);
