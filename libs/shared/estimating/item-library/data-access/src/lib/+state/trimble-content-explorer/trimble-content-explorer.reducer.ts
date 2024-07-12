import { Action, createReducer, on } from '@ngrx/store';
import * as TrimbleContentExplorerActions from './trimble-content-explorer.actions';

export const TRIMBLE_CONTENT_EXPLORER_FEATURE_KEY = 'trimbleContentExplorer';

export interface TrimbleContentExplorerState {
  extendedData: any[];
}

export interface TrimbleContentExplorerPartialState {
  readonly [TRIMBLE_CONTENT_EXPLORER_FEATURE_KEY]: TrimbleContentExplorerState;
}

export const initialTrimbleContentExplorerState: TrimbleContentExplorerState = {
  extendedData: undefined,
};

const reducer = createReducer(
  initialTrimbleContentExplorerState,
  on(TrimbleContentExplorerActions.getExtendedDataSuccess, (state, action) => ({
    ...state,
    extendedData: action.extendedData,
  }))
);

export function trimbleContentExplorerReducer(state: TrimbleContentExplorerState | undefined, action: Action) {
  return reducer(state, action);
}
