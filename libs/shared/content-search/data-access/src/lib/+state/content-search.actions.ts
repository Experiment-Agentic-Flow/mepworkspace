import { createAction, union } from '@ngrx/store';
import { typePropertyIsNotAllowedMsg } from '@ngrx/store/src/models';

export const updateSearchTerm = createAction(
  '[Content Search] SEARCH_TERM_UPDATE',
  (payload: string) => ({payload}),
);
export const loadSearchResultsSuccess = createAction(
  '[Content Search] SEARCH_RESULTS_LOAD_SUCCESS',
  (payload: any[]) => ({payload}),
);
export const loadSearchResultsFailed = createAction(
  '[Content Search] SEARCH_RESULTS_LOAD_FAILED'
);
export const addContentProvider = createAction(
  '[Content Search] CONTENT_PROVIDER_ADD',
  (payload: { id: string, name: string}) => ({payload}),
);
export const selectContentProvider = createAction(
  '[Content Search] CONTENT_PROVIDER_SELECT',
  (payload: string) => ({payload}),
);
export const cancelSearch = createAction(
  '[Content Search] CANCEL_SEARCH',  
);

const contentSearchActions = union({
  updateSearchTerm,
  loadSearchResultsSuccess,
  addContentProvider,
  selectContentProvider,
  loadSearchResultsFailed,
  cancelSearch
});

export type ContentSearchActionsUnion = typeof contentSearchActions;
