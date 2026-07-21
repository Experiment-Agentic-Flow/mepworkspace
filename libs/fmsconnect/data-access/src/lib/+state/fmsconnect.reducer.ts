import { createReducer, on, Action } from '@ngrx/store';

import * as FmsconnectActions from './fmsconnect.actions';
import { ExplorerConfig } from '@hcworkspace/fmsconnect/model';

export const FMSCONNECT_FEATURE_KEY = 'fmsconnect-anywhere';

export interface FmsconnectState {
  explorerConfig: ExplorerConfig | undefined;
}

export const initialState: FmsconnectState = {
  explorerConfig: undefined,
};

const fmsconnectReducer = createReducer(
  initialState,
  on(FmsconnectActions.setExplorerConfig, (state, action) => ({
    ...state,
    explorerConfig: action.explorerConfig,
  }))
);

export const reducer = (state: FmsconnectState | undefined, action: Action) => {
  return fmsconnectReducer(state, action);
};
