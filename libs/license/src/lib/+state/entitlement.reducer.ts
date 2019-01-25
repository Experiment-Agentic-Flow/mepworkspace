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
export interface Entitlement {
  id: string;
  name: string;
  sku: string;
  expiresDate: string;
  startDate: string;
}

export interface EntitlementState {
  list: Entitlement[]; // list of Entitlement; analogous to a sql normalized table
  selectedId?: string; // which Entitlement record has been selected
  loaded: boolean; // has the Entitlement list been loaded
  error?: any; // last none error (if any)
}

export const initialState: EntitlementState = {
  list: [],
  loaded: false
};

export function entitlementReducer(
  state: EntitlementState = initialState,
  action: EntitlementAction
): EntitlementState {
  switch (action.type) {
    case EntitlementActionTypes.LoadEntitlement: {
      state = {
        ...state,
        list: [],
        loaded: false
      }
      break;
    };
    case EntitlementActionTypes.EntitlementLoaded: {
      state = {
        ...state,
        list: action.payload,
        loaded: true
      };
      break;
    }
    case EntitlementActionTypes.EntitlementSelected: {
      state = {
        ...state,
       loaded: true,
       selectedId: action.entitlementId
      };
      break;
    }
  }
  return state;
}
