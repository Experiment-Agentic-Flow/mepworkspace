import { PicklistsAction, PicklistsActionTypes } from './picklists.actions';

export const PICKLISTS_FEATURE_KEY = 'picklists';

/**
 * Interface for the 'Picklists' data used in
 *  - PicklistsState, and
 *  - picklistsReducer
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */
export interface Entity {}

export interface PicklistsState {
  list: Entity[]; // list of Picklists; analogous to a sql normalized table
  selectedId?: string | number; // which Picklists record has been selected
  loaded: boolean; // has the Picklists list been loaded
  error?: any; // last none error (if any)
}

export interface PicklistsPartialState {
  readonly [PICKLISTS_FEATURE_KEY]: PicklistsState;
}

export const initialPicklistState: PicklistsState = {
  list: [],
  loaded: false
};

export function picklistsReducer(state: PicklistsState = initialPicklistState, action: PicklistsAction): PicklistsState {
  switch (action.type) {
    case PicklistsActionTypes.PicklistsLoaded: {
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
