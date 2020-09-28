import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CONTENTDATA_FEATURE_KEY, ContentDataState } from './content-data.reducer';
import { SearchResultsViewModel } from '../models/search-view.model';
import { LuckinsSearchResultsViewModel } from '@hcworkspace/shared/content-providers/luckins/data-access';

function isSearchViewModel(data: any[]): data is SearchResultsViewModel[] {
  return data[0].fittingEntryID !== undefined;
}

// Lookup the 'ContentData' feature state managed by NgRx
const getContentDataState = createFeatureSelector<ContentDataState>(CONTENTDATA_FEATURE_KEY);

const getLoaded = createSelector(
  getContentDataState,
  (state: ContentDataState) => state.loaded
);

const getAllContentData = createSelector(
  getContentDataState,
  getLoaded,
  (state: ContentDataState, isLoaded) => {
    return isLoaded ? state.list : [];
  }
);
const getSelectedId = createSelector(
  getContentDataState,
  (state: ContentDataState) => state.selectedId
);

const getSelectedContentData = createSelector(
  getAllContentData,
  getSelectedId,
  (contentData, id) => {
    let result: SearchResultsViewModel | LuckinsSearchResultsViewModel;
    if (contentData && contentData.length > 0) {
      if (isSearchViewModel(contentData)) {
        result = contentData.find(it => it['fittingEntryID'] === id);
      } else {
        result = contentData.find(it => it['tsiItemCode'] === id);
      }
    }
    return result ? Object.assign({}, result) : undefined;
  }
);

const getItemDetailsLoaded = createSelector(
  getContentDataState,
  (state: ContentDataState) => state.itemDetailsLoaded
);

const getItemDetails = createSelector(
  getContentDataState,
  getItemDetailsLoaded,
  (state: ContentDataState, isLoaded) => {
    return isLoaded ? state.itemDetails : null;
  }
);

const getSelectedItemDetails = createSelector(
  getContentDataState, 
  getItemDetailsLoaded,
  (state: ContentDataState) => state.itemDetails
);

const getLuckinsItemPrice = createSelector(
  getContentDataState,
  (state: ContentDataState) => state.price
);

export const contentDataQuery = {
  getLoaded,
  getSelectedId,
  getAllContentData,
  getSelectedContentData,
  getItemDetailsLoaded,
  getItemDetails,
  getSelectedItemDetails,
  getLuckinsItemPrice
};
