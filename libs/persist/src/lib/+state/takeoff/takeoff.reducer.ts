import { TakeoffAction, TakeoffActionTypes } from './takeoff.actions';

/**
 * Interface for the 'Takeoff' data used in
 *  - TakeoffState, and
 *  - takeoffReducer
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */
export interface TakeoffAnnotation {}

export interface TakeoffState {
  list: TakeoffAnnotation[]; // list of Takeoff; analogous to a sql normalized table
  selectedId?: string | number; // which Takeoff record has been selected
  loaded: boolean; // has the Takeoff list been loaded
  error?: any; // last none error (if any)
}

export const initialTakeoffState: TakeoffState = {
  list: [],
  loaded: false
};

export function takeoffReducer(
  state: TakeoffState = initialTakeoffState,
  action: TakeoffAction
): TakeoffState {
  switch (action.type) {
    case TakeoffActionTypes.TakeoffLoaded: {
      state = {
        ...state,
        list: action.payload,
        loaded: true
      };
      break;
    }
    case TakeoffActionTypes.UnloadTakeoff: {
      state = {
        ...state,
        list: [],
        loaded: false
      };
      break;
    }    
  }
  return state;
}
