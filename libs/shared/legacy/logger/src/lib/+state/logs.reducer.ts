import { LogsAction, LogsActionTypes } from './logs.actions';

export const LOGS_FEATURE_KEY = 'logs';

/**
 * Interface for the 'Logs' data used in
 *  - LogsState, and
 *  - logsReducer
 *
 *  Note: replace if already defined in another module
 */

/* eslint-disable @typescript-eslint/no-empty-interface */
export interface Log {
  id: string;
  type: string;
  message: string;
  occured: Date;
}

export interface LogsState {
  list: Log[]; // list of Logs; analogous to a sql normalized table
  selectedId?: string | number; // which Logs record has been selected
  loaded: boolean; // has the Logs list been loaded
  error?: any; // last none error (if any)
}

export interface LogsPartialState {
  readonly [LOGS_FEATURE_KEY]: LogsState;
}

export const initialState: LogsState = {
  list: [],
  loaded: false,
};

export function logsReducer(state: LogsState = initialState, action: LogsAction): LogsState {
  switch (action.type) {
    case LogsActionTypes.LogsLoaded: {
      state = {
        ...state,
        list: action.payload,
        loaded: true,
      };
      break;
    }
    case LogsActionTypes.LogAdded: {
      state = {
        ...state,
        list: [...state.list, action.payload],
      };
    }
  }
  return state;
}
