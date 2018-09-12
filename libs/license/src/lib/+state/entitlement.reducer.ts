import {
  EntitlementAction,
  EntitlementActionTypes
} from './entitlement.actions';

/**
 * Interface for the 'Entitlement' data used in
 *  - EntitlementState, and
 *  - entitlementReducer
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */
export interface Entity {}

export interface EntitlementState {
  list: Entity[]; // list of Entitlement; analogous to a sql normalized table
  selectedId?: string | number; // which Entitlement record has been selected
  loaded: boolean; // has the Entitlement list been loaded
  error?: any; // last none error (if any)
}

export const initialStateEntitlement: EntitlementState = {
  list: [],
  loaded: false
};

export function entitlementReducer(
  state: EntitlementState = initialStateEntitlement,
  action: EntitlementAction
): EntitlementState {
  switch (action.type) {
    case EntitlementActionTypes.EntitlementLoaded: {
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
