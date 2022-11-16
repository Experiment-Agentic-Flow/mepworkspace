import { createAction, props } from '@ngrx/store';
import { ResultFilterCategory } from '../../models/result-filter-category';

export const clearResultFilters = createAction('[Content Search] CLEAR_RESULT_FILTERS');

export const loadResultFilters = createAction('[Content Search] LOAD_RESULT_FILTERS');

export const loadResultFiltersSuccess = createAction(
  '[Content Search] LOAD_RESULT_FILTERS_SUCCESS',
  props<{ filterCategories: Array<ResultFilterCategory> }>()
);

export const loadResultFiltersFailure = createAction('[Content Search] LOAD_RESULT_FILTERS_FAILURE');

export const loadResultFiltersCancelled = createAction(
  '[Content Search] LOAD_RESULT_FILTERS_CANCELLED',
);

export const toggleResultFilterPanelOpen = createAction(
  '[Content Search] TOGGLE_RESULT_FILTER_PANEL_OPEN',
  props<{ isOpen: boolean }>()
);

export const resultFilterPanelClosed = createAction(
  '[Content Search] RESULT_FILTER_PANEL_Closed'
);

