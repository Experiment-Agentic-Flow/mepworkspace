import { Action, createReducer, on } from '@ngrx/store';
import { ResultFilterCategory } from '../../models/result-filter-category';
import * as ResultFilterActions from './result-filter.actions';
import * as SearchActions from '../search/search.actions';
import * as SearchFilterActions from '../filters/search-filter.actions';
import * as SearchProviderActions from '../providers/search-provider.actions';
import cloneDeep from 'lodash/cloneDeep';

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
  on(ResultFilterActions.closeResultFilterPanel, (state) => {
    return {
      ...state,
      isPanelOpen: false,
      isResultFiltersLoading: false,
      filterCategories: [],
    };
  }),
  on(ResultFilterActions.loadResultFilters, (state) => {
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
  on(ResultFilterActions.openResultFilterPanel, (state) => {
    return {
      ...state,
      isPanelOpen: true,
    };
  }),
  on(ResultFilterActions.resultFiltersApplied, (state, { filterCategories }) => {
    return {
      ...state,
      selectedFilterCategories: filterCategories,
      isPanelOpen: false,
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
    SearchActions.searchCancelled,
    SearchActions.clearState,
    SearchFilterActions.filterCategoriesSelected,
    () => {
      return {
        ...initialResultFilterState,
      };
    }
  ),
  on(ResultFilterActions.clearFiltersApplied, () => {
    return {
      ...initialResultFilterState,
    };
  }),

  on(ResultFilterActions.clearSelectedFilter, (state, { selectedFilter }) => {
    const selectedFilterCategoriesClone = cloneDeep(state.selectedFilterCategories);
    const selectedFilterCategories = clearSelectedFilter(selectedFilterCategoriesClone, selectedFilter);
    if (isEmptySelectedFilters(selectedFilterCategories))
      return {
        ...initialResultFilterState,
      };
    else
      return {
        ...state,
        selectedFilterCategories: selectedFilterCategories,
      };
  })
);

export function clearSelectedFilter(selectedFilterCategories: Array<ResultFilterCategory>, selectedFilter: string) {
  for (let index = 0; index < selectedFilterCategories.length; index++) {
    selectedFilterCategories[index].filterItems = selectedFilterCategories[index].filterItems.filter(
      (filterName) => filterName !== selectedFilter
    );
    if (selectedFilterCategories[index].filterItems.length === 0) {
      selectedFilterCategories.splice(index, 1);
    }
  }

  return selectedFilterCategories;
}

export function isEmptySelectedFilters(selectedFilterCategories: Array<ResultFilterCategory>) {
  for (let index = 0; index < selectedFilterCategories.length; index++) {
    if (selectedFilterCategories[index].filterItems.length !== 0) return false;
  }

  return true;
}

export function resultFilterReducer(state: ResultFilterState | undefined, action: Action) {
  return reducer(state, action);
}
