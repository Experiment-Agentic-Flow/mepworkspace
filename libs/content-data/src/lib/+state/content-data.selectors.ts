import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CONTENTDATA_FEATURE_KEY, ContentDataState } from './content-data.reducer';

// Lookup the 'ContentData' feature state managed by NgRx
const getContentDataState = createFeatureSelector<ContentDataState>(CONTENTDATA_FEATURE_KEY);

const getLoaded = createSelector(
  getContentDataState,
  (state: ContentDataState) => state.loaded
);
const getError = createSelector(
  getContentDataState,
  (state: ContentDataState) => state.error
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
    const result = contentData.find(it => it['fittingEntryID'] === id);
    return result ? Object.assign({}, result) : undefined;
  }
);

const getGridColumns = createSelector(
  getContentDataState,
  (state: ContentDataState) => {
    return state.gridColumns;
  }
);

export const contentDataQuery = {
  getLoaded,
  getError,
  getSelectedId,
  getAllContentData,
  getSelectedContentData,
  getGridColumns
};
