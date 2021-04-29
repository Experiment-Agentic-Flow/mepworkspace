import { SearchFilterCategory } from '@hcworkspace/teklamep/contentbrowser/util';
import { createAction, union } from '@ngrx/store';

export const updateSearchTerm = createAction('[Content Search] SEARCH_TERM_UPDATE', (payload: string) => ({ payload }));

export const updatePageSize = createAction('[Content Search] PAGE_SIZE_UPDATE', (payload: number) => ({ payload }));

export const loadSearchResultsSuccess = createAction(
  '[Content Search] SEARCH_RESULTS_LOAD_SUCCESS',
  (payload: any[]) => ({ payload })
);
export const loadSearchResultsFailed = createAction('[Content Search] SEARCH_RESULTS_LOAD_FAILED');

export const loadPagedSearchResults = createAction(
  '[Content Search] SEARCH_RESULTS_PAGE_LOAD',
  (payload: { pageNumber: number; pageSize: number }) => ({ payload })
);
export const loadPagedSearchResultsSuccess = createAction(
  '[Content Search] SEARCH_RESULTS_PAGE_LOAD_SUCCESS',
  (payload: { pageNumber: number; data: any[]; totalCount: number }) => ({ payload })
);
export const loadPagedSearchResultsFailed = createAction('[Content Search] SEARCH_RESULTS_PAGE_LOAD_FAILED');

export const addSearchProvider = createAction(
  '[Content Search] SEARCH_PROVIDER_ADD',
  (payload: { id: string; name: string, key: string }) => ({ payload })
);
export const selectSearchProvider = createAction('[Content Search] SEARCH_PROVIDER_SELECT', (payload: string) => ({
  payload
}));
export const cancelSearch = createAction('[Content Search] CANCEL_SEARCH');

export const clearState = createAction('[Content Search] CLEAR_STATE');

export const searchResultsSelected = createAction('[Content Search] SEARCH_RESULTS_SELECTED', (payload: string[]) => ({
  payload
}));

export const loadFilterCategories = createAction('[Content Search] LOAD_FILTER_CATEGORIES');

export const loadFilterCategoriesSuccess = createAction(
  '[Content Search] LOAD_FILTER_CATEGORIES_SUCCESS',
  (payload: SearchFilterCategory[]) => ({ payload })
);
export const loadFilterCategoriesFailed = createAction('[Content Search] LOAD_FILTER_CATEGORIES_FAILED');

export const loadFilterSubCategories = createAction(
  '[Content Search] LOAD_FILTER_SUB_CATEGORIES',
  (payload: { filterId: string; filterKey: string; filterValue: any; parentFilters: SearchFilterCategory[] }) => ({
    payload
  })
);

export const loadFilterSubCategoriesSuccess = createAction(
  '[Content Search] LOAD_FILTER_SUB_CATEGORIES_SUCCESS',
  (payload: { parentFilterId: string; filters: SearchFilterCategory[] }) => ({ payload })
);

export const cancelLoadFilterSubCategories = createAction('[Content Search] CANCEL_LOAD_FILTER_SUB_CATEGORIES');

export const loadFilterSubCategoriesFailed = createAction('[Content Search] LOAD_FILTER_SUB_CATEGORIES_FAILED');

export const updatedSelectedFilters = createAction(
  '[Content Search] UPDATE_SELECTED_FILTER_CATEGORIES',
  (payload: string[]) => ({ payload })
);

export const updateFilterLoading = createAction(
  '[Content Search] UPDATE_FILTER_CATEGORIES_LOADING',
  (payload: boolean) => ({ payload })
);

export const loadFilterSearch = createAction('[Content Search] LOAD_FILTERED_SEARCH', (payload: { searchFilters: SearchFilterCategory[], searchTerm: string }) => ({
  payload
}));

export const removeSearchProviders = createAction('[Content Search] REMOVE_SEARCH_PROVIDERS');

export const clearSearchResultsKeys = createAction('[Content Search] CLEAR_SEARCH_RESULTS_KEYS');

const contentSearchActions = union({
  updateSearchTerm,
  loadSearchResultsSuccess,
  loadSearchResultsFailed,

  updatePageSize,
  loadPagedSearchResults,
  loadPagedSearchResultsSuccess,
  loadPagedSearchResultsFailed,

  addSearchProvider,
  selectSearchProvider,
  cancelSearch,
  clearState,

  searchResultsSelected,

  loadFilterCategories,
  loadFilterCategoriesSuccess,
  cancelLoadFilterSubCategories,
  loadFilterCategoriesFailed,
  updatedSelectedFilters,
  loadFilterSubCategories,
  loadFilterSubCategoriesSuccess,
  loadFilterSubCategoriesFailed,
  updateFilterLoading,
  loadFilterSearch,
  removeSearchProviders,
  clearSearchResultsKeys
});

export type ContentSearchActionsUnion = typeof contentSearchActions;
