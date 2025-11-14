import { createAction, props } from '@ngrx/store';

export const searchTermUpdated = createAction('[Content Search] SEARCH_TERM_UPDATED', props<{ searchTerm: string }>());

export const pageSizeUpdated = createAction('[Content Search] PAGE_SIZE_UPDATED', props<{ pageSize: number }>());

export const loadSearchResultsSuccess = createAction(
  '[Content Search] LOAD_SEARCH_RESULTS_SUCCESS',
  props<{ results: any[] }>()
);
export const loadSearchResultsFailed = createAction('[Content Search] LOAD_SEARCH_RESULTS_FAILED');

export const searchResultsPageChanged = createAction(
  '[Content Search] SEARCH_RESULTS_PAGE_CHANGED',
  props<{ pageNumber: number; pageSize: number }>()
);
export const loadPagedSearchResultsSuccess = createAction(
  '[Content Search] LOAD_PAGED_SEARCH_RESULTS_SUCCESS',
  props<{ pageNumber: number; results: any[]; totalCount: number }>()
);
export const loadPagedSearchResultsFailed = createAction('[Content Search] LOAD_PAGED_SEARCH_RESULTS_FAILED');

export const searchCancelled = createAction('[Content Search] SEARCH_CANCELLED');

export const clearState = createAction('[Content Search] CLEAR_STATE');

export const searchResultsSelected = createAction(
  '[Content Search] SEARCH_RESULTS_SELECTED',
  (payload: Array<{ id: string }>) => ({
    payload,
  })
);

export const clearSearchResultsKeys = createAction('[Content Search] CLEAR_SEARCH_RESULTS_KEYS');

export const loadResultDetails = createAction('[Content Search] LOAD_RESULT_DETAILS', props<{ itemId: string }>());

export const loadResultDetailsSuccess = createAction(
  '[Content Search] LOAD_RESULT_DETAILS_SUCCESS',
  props<{ itemId: string; result: any }>()
);

export const loadResultDetailsFailed = createAction(
  '[Content Search] LOAD_RESULT_DETAILS_FAILED',
  props<{ itemId: string }>()
);
