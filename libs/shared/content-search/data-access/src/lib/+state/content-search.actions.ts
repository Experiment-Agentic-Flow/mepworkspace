import { createAction, union } from '@ngrx/store';

export const updateSearchTerm = createAction(
  '[Content Search] SEARCH_TERM_UPDATE',
  (payload: string) => ({ payload }),
);
export const loadSearchResultsSuccess = createAction(
  '[Content Search] SEARCH_RESULTS_LOAD_SUCCESS',
  (payload: any[]) => ({ payload }),
);
export const loadSearchResultsFailed = createAction(
  '[Content Search] SEARCH_RESULTS_LOAD_FAILED'
);
export const loadPagedSearchResults = createAction(
  '[Content Search] SEARCH_RESULTS_PAGE_LOAD',
  (payload: { pageNumber: number, pageSize: number }) => ({ payload }),
);
export const loadPagedSearchResultsSuccess = createAction(
  '[Content Search] SEARCH_RESULTS_PAGE_LOAD_SUCCESS',
  (payload: { pageNumber: number, data: any[], totalCount: number }) => ({ payload }),
);
export const loadPagedSearchResultsFailed = createAction(
  '[Content Search] SEARCH_RESULTS_PAGE_LOAD_FAILED'
);

export const addContentProvider = createAction(
  '[Content Search] CONTENT_PROVIDER_ADD',
  (payload: { id: string, name: string }) => ({ payload }),
);
export const selectContentProvider = createAction(
  '[Content Search] CONTENT_PROVIDER_SELECT',
  (payload: string) => ({ payload }),
);
export const cancelSearch = createAction(
  '[Content Search] CANCEL_SEARCH',
);

export const searchResultsSelected = createAction(
  '[Content Search] SEARCH_RESULTS_SELECTED',
  (payload: string[]) => ({ payload }),
);

export const loadFilterCategories = createAction(
  '[Content Search] LOAD_FILTER_CATEGORIES'
);
export const loadFilterCategoriesSuccess = createAction(
  '[Content Search] LOAD_FILTER_CATEGORIES_SUCCESS',
  (payload: any[]) => ({ payload }),
);
export const loadFilterCategoriesFailed = createAction(
  '[Content Search] LOAD_FILTER_CATEGORIES_FAILED'
);

const contentSearchActions = union({
  updateSearchTerm,
  loadSearchResultsSuccess,
  loadSearchResultsFailed,

  loadPagedSearchResults,
  loadPagedSearchResultsSuccess,
  loadPagedSearchResultsFailed,

  addContentProvider,
  selectContentProvider,
  cancelSearch,

  searchResultsSelected,

  loadFilterCategories,
  loadFilterCategoriesSuccess,
  loadFilterCategoriesFailed
});

export type ContentSearchActionsUnion = typeof contentSearchActions;
