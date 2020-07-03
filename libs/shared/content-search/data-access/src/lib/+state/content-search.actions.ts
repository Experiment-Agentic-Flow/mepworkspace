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

export const gotoPage = createAction(
  '[Content Search] GOTO_PAGE',
  (payload: { pageNumber: number, pageSize: number }) => ({ payload }),
);
export const gotoPageSuccess = createAction(
  '[Content Search] GOTO_PAGE_SUCCESS',
  (payload: { pageNumber: number, pageSize: number, data: any[], totalCount: number }) => ({ payload }),
);
export const gotoPageFailed = createAction(
  '[Content Search] GOTO_PAGE_FAILED'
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

const contentSearchActions = union({
  updateSearchTerm,
  loadSearchResultsSuccess,
  loadSearchResultsFailed,

  gotoPage,
  gotoPageSuccess,
  gotoPageFailed,

  addContentProvider,
  selectContentProvider,
  cancelSearch
});

export type ContentSearchActionsUnion = typeof contentSearchActions;
