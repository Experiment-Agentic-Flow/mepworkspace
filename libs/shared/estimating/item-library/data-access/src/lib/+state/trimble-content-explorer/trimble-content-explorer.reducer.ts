import { Action, createReducer, on } from "@ngrx/store";
import * as TrimbleContentExplorerActions from './trimble-content-explorer.actions';

export const TRIMBLE_CONTENT_EXPLORER_FEATURE_KEY = 'trimbleContentExplorer';

export interface TrimbleContentExplorerState {
  customData: any[];
}

export interface TrimbleContentExplorerPartialState {
  readonly [TRIMBLE_CONTENT_EXPLORER_FEATURE_KEY]: TrimbleContentExplorerState;
}

export const initialTrimbleContentExplorerState: TrimbleContentExplorerState = {
  customData: undefined,
};

const reducer = createReducer(
  initialTrimbleContentExplorerState,
  on(TrimbleContentExplorerActions.loadCustomDataSuccess, (state, action) => ({
    ...state,
    customData: action.customData
  })),
  on(TrimbleContentExplorerActions.saveCustomDataSuccess, (state, action) => ({
    ...state,
    //customData: [...state.customData.map((item) => (item.id === action.customData.id ? action.customData : item))]
  })),
);

export function trimbleContentExplorerReducer(state: TrimbleContentExplorerState | undefined, action: Action) {
  return reducer(state, action);
}
