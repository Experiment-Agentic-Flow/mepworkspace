import { createAction, props } from '@ngrx/store';
import { ResultFilterCategory } from '../../models/result-filter-category';

export const closeResultFilterPanel = createAction('[Content Search] CLOSE_RESULT_FILTER_PANEL');

export const loadResultFilters = createAction('[Content Search] LOAD_RESULT_FILTERS');

export const loadResultFiltersSuccess = createAction(
  '[Content Search] LOAD_RESULT_FILTERS_SUCCESS',
  props<{ filterCategories: Array<ResultFilterCategory> }>()
);

export const loadResultFiltersFailure = createAction('[Content Search] LOAD_RESULT_FILTERS_FAILURE');

export const loadResultFiltersCancelled = createAction('[Content Search] LOAD_RESULT_FILTERS_CANCELLED');

export const openResultFilterPanel = createAction('[Content Search] OPEN_RESULT_FILTER_PANEL');

export const resultFiltersApplied = createAction(
  '[Content Search] RESULT_FILTERS_APPLIED',
  props<{ filterCategories: Array<ResultFilterCategory> }>()
);

export const clearFiltersApplied = createAction('[Content Search] CLEAR_FILTERS_APPLIED');

export const clearSelectedFilter = createAction(
  '[Content Search] CLEAR_SELECTED_FILTER',
  props<{ selectedFilter: string }>()
);
