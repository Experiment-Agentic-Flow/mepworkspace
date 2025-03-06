import { Action, createReducer, on } from '@ngrx/store';
import { SearchFilterCategory } from '../../models/search-filter-category';
import * as SearchFilterActions from './search-filter.actions';
import * as SearchProviderActions from '../providers/search-provider.actions';
import * as SearchActions from '../search/search.actions';

export interface SearchFilterState {
  isLoadingFilters: boolean;
  filterCategories: SearchFilterCategory[];
  selectedFilterKeys: string[];
  scopeId?: string;
}

export const initialFilterState: SearchFilterState = {
  isLoadingFilters: false,
  filterCategories: [],
  selectedFilterKeys: [],
  scopeId: null,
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
    const filterCategories = updateFilterWithSubcategories(
      state.filterCategories,
      action.filters,
      action.parentFilterId
    );
    const newState = {
      ...state,
      filterCategories,
      isLoadingFilters: false,
    };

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
  on(SearchProviderActions.searchProviderSelected, (state, action) => {
    return {
      ...initialFilterState,
      scopeId: action.scopeId,
    };
  }),
  on(SearchActions.clearState, (state, action) => {
    return {
      ...initialFilterState,
    };
  })
);

/**
 * Find and replace a filter in the tree with a copy that includes the loaded subcategories.
 * */
export function updateFilterWithSubcategories(
  allFilters: SearchFilterCategory[],
  children: SearchFilterCategory[],
  parentFilterId: string
): SearchFilterCategory[] {
  const categoryFilters = [...allFilters];
  const parentFilterIndex = categoryFilters.findIndex((filter) => filter.id === parentFilterId);

  if (parentFilterIndex > -1) {
    const categoryFilter = { ...categoryFilters[parentFilterIndex] };
    categoryFilter.children = children;
    categoryFilter.areChildrenLoaded = true;
    categoryFilters[parentFilterIndex] = categoryFilter;
  } else {
    for (let i = 0; i < categoryFilters.length; i++) {
      if (!!categoryFilters[i].children) {
        const categoryFilter = { ...categoryFilters[i] };
        categoryFilter.children = updateFilterWithSubcategories(categoryFilter.children, children, parentFilterId);
        categoryFilters[i] = categoryFilter;
      }
    }
  }
  return categoryFilters;
}

export function searchFilterReducer(state: SearchFilterState | undefined, action: Action) {
  return reducer(state, action);
}
