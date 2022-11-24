import { Action, createReducer, on } from '@ngrx/store';
import { ResultFilterCategory } from '../../models/result-filter-category';
import * as ResultFilterActions from './result-filter.actions';
import * as SearchActions from '../search/search.actions';
import * as SearchProviderActions from '../providers/search-provider.actions';

export interface ResultFilterState {
  isPanelOpen: boolean;
  isResultFiltersLoading: boolean;
  filterCategories: Array<ResultFilterCategory>;
  selectedFilterCategories: Array<ResultFilterCategory>;
}

export const initialResultFilterState: ResultFilterState = {
  isPanelOpen: false,
  isResultFiltersLoading: false,
  filterCategories: [],
  selectedFilterCategories: [],
};

const reducer = createReducer<ResultFilterState>(
  initialResultFilterState,
  on(ResultFilterActions.resultFiltersApplied, (state, { filterCategories }) => {
    return {
      ...state,
      selectedFilterCategories: filterCategories,
      isPanelOpen: false,
    };
  }),
  on(ResultFilterActions.openResultFilterPanel, (state) => {
    return {
      ...state,
      isPanelOpen: true,
    };
  }),
  on(ResultFilterActions.loadResultFilters, (state) => {
    return {
      ...state,
      filterCategories: [],
      isResultFiltersLoading: true,
      selectedFilterCategories: [],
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

  //Non result filter actions
  on(SearchActions.searchTermUpdated, (state, { searchTerm }) => {
    if (!!searchTerm) {
      return {
        ...state,
        filterCategories: [],
        isResultFiltersLoading: true,
        selectedFilterCategories: [],
      };
    } else {
      return {
        ...initialResultFilterState,
      };
    }
  }),
  on(
    SearchProviderActions.searchProviderSelected,
    SearchActions.cancelSearch,
    SearchActions.clearState,
    ResultFilterActions.closeResultFilterPanel,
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
