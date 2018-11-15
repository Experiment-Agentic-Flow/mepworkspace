import { LineItemsAction, LineItemsActionTypes } from './line-items.actions';

/**
 * Interface for the 'LineItems' data used in
 *  - LineItemsState, and
 *  - lineItemsReducer
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */
export interface LineItems {}

export interface LineItemsState {
  list: LineItems[]; // list of LineItems; analogous to a sql normalized table
  selectedId?: string | number; // which LineItems record has been selected
  loaded: boolean; // has the LineItems list been loaded
  error?: any; // last none error (if any)
}

export const tickSheetInitialState: LineItemsState = {
  list: [],
  loaded: false
};

export function lineItemsReducer(
  state: LineItemsState = tickSheetInitialState,
  action: LineItemsAction
): LineItemsState {
  switch (action.type) {
    case LineItemsActionTypes.LineItemsLoaded: {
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
