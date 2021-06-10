import { createSelector } from '@ngrx/store';
import { SearchFilterCategory } from '../../models/search-filter-category';
import { getfeatureState } from '../content-search.reducer';

const findFilter = (filterId: string, filters: SearchFilterCategory[]) => {
  const stack: Array<SearchFilterCategory> = [...filters];
  while (stack.length > 0) {
    const filter = stack.pop();
    if (filter.id === filterId) {
      return filter;
    }
    if (filter.children) {
      stack.push(...filter.children);
    }
  }
};

const filterState = createSelector(getfeatureState, (state) => state.filters);

export const getFilterCategories = createSelector(filterState, (state) => {
  return state.filterCategories;
});

export const getSelectedFilterCategories = createSelector(filterState, (state) => {
  if (state.selectedFilterKeys.length > 0) {
    return state.selectedFilterKeys.map((key) => findFilter(key, state.filterCategories));
  }
  return [];
});

export const getIsLoadingFilters = createSelector(filterState, (state) => state.isLoadingFilters);
