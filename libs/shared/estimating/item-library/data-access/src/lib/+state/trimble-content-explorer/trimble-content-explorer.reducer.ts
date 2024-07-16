import { Action, createReducer, on } from '@ngrx/store';
import * as TrimbleContentExplorerActions from './trimble-content-explorer.actions';

export const TRIMBLE_CONTENT_EXPLORER_FEATURE_KEY = 'trimbleContentExplorer';

export interface TrimbleContentExplorerState {
  extendedData: any[];
  listId: string;
}

export interface TrimbleContentExplorerPartialState {
  readonly [TRIMBLE_CONTENT_EXPLORER_FEATURE_KEY]: TrimbleContentExplorerState;
}

export const initialTrimbleContentExplorerState: TrimbleContentExplorerState = {
  extendedData: undefined,
  listId: undefined,
};

const reducer = createReducer(
  initialTrimbleContentExplorerState,
  on(TrimbleContentExplorerActions.getExtendedDataSuccess, (state, action) => ({
    ...state,
    extendedData: action.extendedData,
  })),
  on(TrimbleContentExplorerActions.loadListIdSuccess, (state, action) => ({
    ...state,
    listId: action.ListId,
  })),
  on(TrimbleContentExplorerActions.getExtendedData, (state) => ({
    ...state,
    extendedData: undefined,
  })),
);

export function trimbleContentExplorerReducer(state: TrimbleContentExplorerState | undefined, action: Action) {
  return reducer(state, action);
}
