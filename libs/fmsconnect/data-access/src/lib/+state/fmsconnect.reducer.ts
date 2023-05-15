
import { createReducer, on, Action } from '@ngrx/store';

import * as FmsconnectActions from './fmsconnect.actions';
import { TokenConfig, ExplorerConfig } from '@hcworkspace/fmsconnect/model';

export const FMSCONNECT_FEATURE_KEY = 'fmsconnect-anywhere';

export interface FmsconnectState {
  tokenConfig: TokenConfig | undefined;
  explorerConfig: ExplorerConfig | undefined;
}

export const initialState: FmsconnectState = {
  tokenConfig: undefined,
  explorerConfig: undefined,
};

const fmsconnectReducer = createReducer(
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

export const reducer = (state: FmsconnectState | undefined, action: Action) => {
  return fmsconnectReducer(state, action);
};