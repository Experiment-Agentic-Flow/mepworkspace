import { WbsItemDto } from '../models/dto/wbsitem';

export const WBSITEMS_FEATURE_KEY = 'wbsItems';

/**
 * Interface for the 'WbsItems' data used in
 *  - WbsItemsState, and
 *  - wbsItemsReducer
 *
 *  Note: replace if already defined in another module
 */

export interface WbsItemsState {
  wbsItemList: WbsItemDto[]; // list of WbsItems; analogous to a sql normalized table
  selectedId?: string | number; // which WbsItems record has been selected
  loaded: boolean; // has the WbsItems list been loaded
  error?: any; // last none error (if any)
  // Which wbs is just created? It's different than selectedId
  createdId?: string[] | number | string;
  created?: WbsItemDto;
  updated?: WbsItemDto;
  deletedWbsItemId?: string;
}

export interface WbsItemsPartialState {
  readonly [WBSITEMS_FEATURE_KEY]: WbsItemsState;
}
