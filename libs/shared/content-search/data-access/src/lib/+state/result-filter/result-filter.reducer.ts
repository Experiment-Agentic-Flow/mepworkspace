import { Action, createReducer, on } from '@ngrx/store';
import { ResultFilterCategory } from '../../models/result-filter-category';
import * as ResultFilterActions from './result-filter.actions';
import * as SearchActions from '../search/search.actions';
import * as SearchProviderActions from '../providers/search-provider.actions';

export interface ResultFilterState {
  isPanelOpen: boolean;
  isResultFiltersLoading: boolean;
  filterCategories: Array<ResultFilterCategory>;
}

export const initialResultFilterState: ResultFilterState = {
  isPanelOpen: false,
  isResultFiltersLoading: false,
  filterCategories: [],
};

const reducer = createReducer<ResultFilterState>(
  initialResultFilterState,
  on(ResultFilterActions.toggleResultFilterPanelOpen, (state, { isOpen }) => {
    return {
      ...state,
      isPanelOpen: isOpen,
    };
  }),
  on(ResultFilterActions.loadResultFilters, SearchActions.searchTermUpdated, (state) => {
    return {
      ...state,
      filterCategories: [],
      isResultFiltersLoading: true,
    };
  }),
  on(ResultFilterActions.loadResultFiltersSuccess, (state, { filterCategories }) => {
    return {
      ...state,
      filterCategories,
      isResultFiltersLoading: false,
    };
  }),
  on(ResultFilterActions.loadResultFiltersFailure, (state) => {
    return {
      ...state,
      filterCategories: [],
      isResultFiltersLoading: false,
    };
  }),

  on(
    SearchProviderActions.searchProviderSelected,
    SearchActions.cancelSearch,
    SearchActions.clearState,
    ResultFilterActions.clearResultFilters,
    () => {
      return {
        ...initialResultFilterState,
      };
    }
  )
);

export function resultFilterReducer(state: ResultFilterState | undefined, action: Action) {
  return reducer(state, action);
}
