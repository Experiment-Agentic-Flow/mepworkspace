import { ConfigureAction, ConfigureActionTypes } from './configure.actions';

/**
 * Interface for the 'Configure' data used in
 *  - ConfigureState, and
 *  - configureReducer
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */
export interface Entity {}

export interface ConfigureState {
  list: Entity[]; // list of Configure; analogous to a sql normalized table
  selectedId?: string | number; // which Configure record has been selected
  loaded: boolean; // has the Configure list been loaded
  error?: any; // last none error (if any)
}

export const initialState: ConfigureState = {
  list: [],
  loaded: false
};

export function configureReducer(
  state: ConfigureState = initialState,
  action: ConfigureAction
): ConfigureState {
  switch (action.type) {
    case ConfigureActionTypes.ConfigureLoaded: {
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
