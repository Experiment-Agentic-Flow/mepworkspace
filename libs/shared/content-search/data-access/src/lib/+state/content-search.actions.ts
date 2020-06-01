import { createAction, union } from '@ngrx/store';

export const updateSearchTerm = createAction(
  '[Content Search] SEARCH_TERM_UPDATE',
  (payload: string) => ({payload}),
);
export const loadSearchResultsSuccess = createAction(
  '[Content Search] SEARCH_RESULTS_LOAD_SUCCESS',
  (payload: any[]) => ({payload}),
);
export const addContentProvider = createAction(
  '[Content Search] CONTENT_PROVIDER_ADD',
  (payload: { id: string, name: string}) => ({payload}),
);
export const selectContentProvider = createAction(
  '[Content Search] CONTENT_PROVIDER_SELECT',
  (payload: string) => ({payload}),
);

const contentSearchActions = union({
  updateSearchTerm,
  loadSearchResultsSuccess,
  addContentProvider,
  selectContentProvider
});

export type ContentSearchActionsUnion = typeof contentSearchActions;
