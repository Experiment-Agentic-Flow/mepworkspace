import { ContentDataAction, ContentDataActionTypes } from './content-data.actions';
import { SearchResultsViewModel } from '../models/search-view.model';
import { LuckinsSearchResultsViewModel } from '../models/luckins-search-view.model';
import { LuckinsFittingViewModel } from '../models/luckins-fitting-view.model';
import { LuckinsItemPriceViewModel } from '../models/luckins-item-price-view.model';
import { LuckinsItemPriceUpdate } from '../models/luckins-item-price-update';

function isLuckinsSearchViewModel(data: any[]): data is LuckinsSearchResultsViewModel[] {
  return data[0].tsiItemCode !== undefined;
}

export const CONTENTDATA_FEATURE_KEY = 'contentData';

/**
 * Interface for the 'ContentData' data used in
 *  - ContentDataState, and the reducer function
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */

export interface ContentDataState {
  list: SearchResultsViewModel[] | LuckinsSearchResultsViewModel[]; // list of ContentData; analogous to a sql normalized table
  showSearchResults: boolean;
  selectedId?: string | number; // which ContentData record has been selected
  loaded: boolean; // has the ContentData list been loaded
  itemDetailsLoaded?: boolean;
  itemDetails?: LuckinsFittingViewModel;
  price: LuckinsItemPriceViewModel;
  priceUpdatesLoaded: boolean;
  priceUpdates: LuckinsItemPriceUpdate[];
}

export interface ContentDataPartialState {
  readonly [CONTENTDATA_FEATURE_KEY]: ContentDataState;
}

export const initialState: ContentDataState = {
  list: [],
  showSearchResults: false,
  loaded: false,
  itemDetailsLoaded: false,
  itemDetails: null,
  price: null,
  priceUpdatesLoaded: false,
  priceUpdates: []
};

export function contentDataReducer(
  state: ContentDataState = initialState,
  action: ContentDataAction
): ContentDataState {
  switch (action.type) {
    case ContentDataActionTypes.ContentDataLoaded: {
      state = {
        ...state,
        list: action.payload,
        loaded: true,
        showSearchResults: true,
        selectedId: null
      };
      break;
    }
    case ContentDataActionTypes.RowItemSelected: {
      state = {
        ...state,
        selectedId: action.payload
      };
      break;
    }
    case ContentDataActionTypes.ClearContentData: {
      state = {
        ...state,
        loaded: false,
        list: [],
        itemDetailsLoaded: false
      };
      break;
    }
    case ContentDataActionTypes.ClearSelectedId: {
      state = {
        ...state,
        selectedId: null
      };
      break;
    }
    case ContentDataActionTypes.ItemDetailsLoaded: {
      state = {
        ...state,
        itemDetailsLoaded: true,
        itemDetails: action.payload
      };
      break;
    }
    //this is only applicable for UK
    case ContentDataActionTypes.DataSourceItemsLoaded: {
      if (isLuckinsSearchViewModel(state.list)) {
        state = {
          ...state,
          list: [...state.list].map(
            item => action.payload.find(newItem => newItem.tsiItemCode === item.tsiItemCode) || item
          )
        };
      }
      break;
    }
    case ContentDataActionTypes.PriceForLuckinsItemsLoaded: {
      state = {
        ...state,
        price: action.payload
      };
      break;
    }
    case ContentDataActionTypes.UnloadPricing:
    case ContentDataActionTypes.FetchPriceForLuckinsItems: {
      state = {
        ...state,
        price: null
      };
      break;
    }
    case ContentDataActionTypes.PriceUpdatesLoaded: {
      state = {
        ...state,
        priceUpdatesLoaded: true,
        priceUpdates: action.payload
      };
      break;
    }
    case ContentDataActionTypes.CheckForPriceUpdates: {
      state = {
        ...state,
        priceUpdatesLoaded: false,
        priceUpdates: []
      };
      break;
    }
  }
  return state;
}
