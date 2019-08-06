import { WbsItemsAction, WbsItemsActionTypes } from './wbs-items.actions';

export const WBSITEMS_FEATURE_KEY = 'wbsItems';

/**
 * Interface for the 'WbsItems' data used in
 *  - WbsItemsState, and
 *  - wbsItemsReducer
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */
export interface Wbs {
  id: string;
}

export interface WbsItemsState {
  list: Wbs[]; // list of WbsItems; analogous to a sql normalized table
  selectedId?: string | number; // which WbsItems record has been selected
  loaded: boolean; // has the WbsItems list been loaded
  error?: any; // last none error (if any)
}

export interface WbsItemsPartialState {
  readonly [WBSITEMS_FEATURE_KEY]: WbsItemsState;
}

export const initialStateWbsItems: WbsItemsState = {
  list: [],
  loaded: false
};

export function wbsItemsReducer(state: WbsItemsState = initialStateWbsItems, action: WbsItemsAction): WbsItemsState {
  switch (action.type) {
    case WbsItemsActionTypes.WbsItemsLoaded: {
      state = {
        ...state,
        list: action.payload,
        loaded: true
      };
      break;
    }

    case WbsItemsActionTypes.WbsItemCreated: {
      state = {
        ...state,
        list: [...state.list, action.payload],
        selectedId: action.payload.id
      };
      break;
    }

    case WbsItemsActionTypes.WbsItemDeleted: {
      var index = state.list.findIndex(wb => wb.id === action.id);
      var oldWbsTypestate = [...state.list];
      if(index >= 0){
        oldWbsTypestate.splice(index,1);
      }
      state = {
        ...state,
        list: oldWbsTypestate,
        selectedId: null
      };
      break;
    }

  }
  return state;
}
