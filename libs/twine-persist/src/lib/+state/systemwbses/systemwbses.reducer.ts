import { SystemwbsesAction, SystemwbsesActionTypes } from './systemwbses.actions';

export const SYSTEMWBSES_FEATURE_KEY = 'systemwbses';

/**
 * Interface for the 'Systemwbses' data used in
 *  - SystemwbsesState, and
 *  - systemwbsesReducer
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */
export interface Entity {}

export interface SystemwbsesState {
  list: Entity[]; // list of Systemwbses; analogous to a sql normalized table
  selectedId?: string | number; // which Systemwbses record has been selected
  loaded: boolean; // has the Systemwbses list been loaded
  error?: any; // last none error (if any)
}

export interface SystemwbsesPartialState {
  readonly [SYSTEMWBSES_FEATURE_KEY]: SystemwbsesState;
}

export const initialSystemWbsesState: SystemwbsesState = {
  list: [],
  loaded: false
};

export function systemwbsesReducer(
  state: SystemwbsesState = initialSystemWbsesState,
  action: SystemwbsesAction
): SystemwbsesState {
  switch (action.type) {
    case SystemwbsesActionTypes.SystemwbsesLoaded: {
      state = {
        ...state,
        list: action.payload,
        loaded: true
      };
      break;
    }
  }
  return state;
}
