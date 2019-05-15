import { CostLibraryItemsAction, CostLibraryItemsActionTypes } from './cost-library-items.actions';
import { ItemDto } from 'apps/twineui/src/app/dto/item';

export const COSTLIBRARYITEMS_FEATURE_KEY = 'costLibraryItems';

/**
 * Interface for the 'CostLibraryItems' data used in
 *  - CostLibraryItemsState, and
 *  - costLibraryItemsReducer
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */
//export interface ItemEntity {}

export interface CostLibraryItemsState {
  list: ItemDto[]; // list of CostLibraryItems; analogous to a sql normalized table
  selectedId?: string | number; // which CostLibraryItems record has been selected
  loaded: boolean; // has the CostLibraryItems list been loaded
  error?: any; // last none error (if any)
  createdId?: string | number;
}

export interface CostLibraryItemsPartialState {
  readonly [COSTLIBRARYITEMS_FEATURE_KEY]: CostLibraryItemsState;
}

export const initialCostLibraryItemsState: CostLibraryItemsState = {
  list: [],
  loaded: false
}

export function costLibraryItemsReducer(
  state: CostLibraryItemsState = initialCostLibraryItemsState,
  action: CostLibraryItemsAction
): CostLibraryItemsState {
  switch (action.type) {
    case CostLibraryItemsActionTypes.CostLibraryItemsLoaded: {
      state = {
        ...state,
        list: action.payload,
        loaded: true
      };
      break;
    }
    case CostLibraryItemsActionTypes.CostLibraryItemCreated: {
      state = {
        ...state,
        list: [...state.list, action.payload],
        createdId: action.payload.id,
      };
      this.library.items.push(action.payload);
      //console.log("item created:", action.payload.id);
      break;
    }
  }
  return state;
}
