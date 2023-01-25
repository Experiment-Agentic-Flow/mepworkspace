import { Action, createReducer, on } from '@ngrx/store';
import { SearchFilterCategory } from '../../models/search-filter-category';
import * as SearchFilterActions from './search-filter.actions';
import * as SearchProviderActions from '../providers/search-provider.actions';
import * as SearchActions from '../search/search.actions';

export interface SearchFilterState {
  isLoadingFilters: boolean;
  filterCategories: SearchFilterCategory[];
  selectedFilterKeys: string[];
}

export const initialFilterState: SearchFilterState = {
  isLoadingFilters: false,
  filterCategories: [],
  selectedFilterKeys: [],
};

const reducer = createReducer<SearchFilterState>(
  initialFilterState,
  on(SearchFilterActions.loadFilterCategoriesSuccess, (state, action) => {
    return {
      ...state,
      filterCategories: [...action.filters.map((filter) => ({ ...filter }))],
      isLoadingFilters: false,
      selectedFilterKeys: [...action.filters.filter((category) => category.expanded).map((category) => category.id)],
    };
  }),
  on(SearchFilterActions.loadFilterCategoriesFailed, (state, action) => {
    return {
      ...state,
      isLoadingFilters: false,
    };
  }),
  on(SearchFilterActions.loadFilterSubCategoriesSuccess, (state, action) => {
    const newState = {
      ...state,
      isLoadingFilters: false,
    };
    updateFilterWithsubcategories(newState.filterCategories, action.filters, action.parentFilterId);
    return newState;
  }),
  on(SearchFilterActions.loadFilterSubCategoriesFailed, (state, action) => {
    return {
      ...state,
      filterCategories: [...state.filterCategories],
      isLoadingFilters: false,
    };
  }),
  on(SearchFilterActions.loadingFilterCategories, (state, action) => {
    return {
      ...state,
      filterCategories: [...state.filterCategories],
      isLoadingFilters: action.loading,
    };
  }),
  on(
    SearchFilterActions.filterCategoriesSelected,
    SearchFilterActions.filterCategoriesAutoSelected,
    (state, action) => {
      return {
        ...state,
        selectedFilterKeys: [...action.selectedFilterIds],
      };
    }
  ),
  on(SearchFilterActions.categorySearchCancelled, SearchActions.searchTermUpdated, (state, action) => {
    return {
      ...state,
      selectedFilterKeys: [],
      isLoadingFilters: false,
    };
  }),

  // Non filter actions
  on(SearchActions.clearState, SearchProviderActions.searchProviderSelected, (state, action) => {
    return {
      ...initialFilterState,
    };
  })
);

/**
 * Find and replace a filter in the tree with a copy that includes the loaded subcategories.
 * */
export function updateFilterWithsubcategories(
  allFilters: SearchFilterCategory[],
  children: SearchFilterCategory[],
  parentFilterId: string
) {
  const categoryFilters = [...allFilters];
  const parentFilterIndex = categoryFilters.findIndex((filter) => filter.id === parentFilterId);

  if (parentFilterIndex > -1) {
    categoryFilters[parentFilterIndex].children = children;
    categoryFilters[parentFilterIndex].areChildrenLoaded = true;
  } else {
    const childFilters = [];
    categoryFilters.forEach((filter) => {
      if (!!filter.children) {
        childFilters.push(...filter.children);
      }
    });
    updateFilterWithsubcategories(childFilters, children, parentFilterId);
  }
}

export function searchFilterReducer(state: SearchFilterState | undefined, action: Action) {
  return reducer(state, action);
}
