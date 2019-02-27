import { SocketsAction, SocketsActionTypes } from './sockets.actions';

export const SOCKETS_FEATURE_KEY = 'sockets';

/**
 * Interface for the 'Sockets' data used in
 *  - SocketsState, and
 *  - socketsReducer
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */
export interface Entity {}

export interface SocketsState {
  list: Entity[]; // list of Sockets; analogous to a sql normalized table
  selectedId?: string | number; // which Sockets record has been selected
  connected: boolean;
  loaded: boolean; // has the Sockets list been loaded
  error?: any; // last none error (if any)
}

export interface SocketsPartialState {
  readonly [SOCKETS_FEATURE_KEY]: SocketsState;
}

export const initialState: SocketsState = {
  list: [],
  loaded: false,
  connected: false
};

export function socketsReducer(state: SocketsState = initialState, action: SocketsAction): SocketsState {
  switch (action.type) {
    case SocketsActionTypes.SocketsLoaded: {
      state = {
        ...state,
        list: action.payload,
        loaded: true
      };
      break;
    }
    case SocketsActionTypes.SocketConnected: {
      state = {
        ...state,
        connected: true
      };
      break;
    }
    case SocketsActionTypes.SocketDisconnected: {
      state = {
        ...state,
        connected: false
      };
      break;
    }
  }
  return state;
}
