import { createAction, props } from '@ngrx/store';
import { TreeNode } from '@hcworkspace/vendorweb3d/search/model';
import { Paginated, Product } from '@hcworkspace/vendorweb3d/shared/model';
import { Schedule } from '@hcworkspace/vendorweb3d/search/model';
import { FilterParam, Filters, FiltersState } from '@hcworkspace/vendorweb3d/search/model';
import { Vendorweb3dSearchState } from './search.reducer';

export const loadTreeData = createAction('[TreeView] Load Tree Data');
export const loadTreeDataSuccess = createAction('[TreeView] Load Tree Data Success', props<{ nodes: TreeNode[] }>());
export const loadTreeDataFailure = createAction('[TreeView] Load Tree Data Failure', props<{ errorMessage: any }>());

export const selectSchedule = createAction('[TreeView] Select Schedule', props<{ selectedSchedule: Schedule }>());
export const clearSelectedSchedule = createAction('[TreeView] Clear Selected Schedule');

export const toggleTreeView = createAction('[TreeView] Toggle Tree View', props<{ toggleTreeView: boolean }>());
export const resetToggleTreeView = createAction('[TreeView] Reset Toggle Tree View');

export const searchEffectsInit = createAction('[Search] Init');
export const updateSearchState = createAction(
  '[Search] Update State',
  props<{ restoredState: Vendorweb3dSearchState }>()
);

export const loadProducts = createAction(
  '[Search] Load Products',
  props<{ mode: string; searchWords: string; pageSize: number; pageNumber: number; filters?: FilterParam[] }>()
);
export const loadProductsSuccess = createAction(
  '[Search] Load Products Success',
  props<{ products: Paginated<Product>; mode: string; filters: Filters }>()
);
export const loadProductsFailure = createAction('[Search] Load Products Failure', props<{ errorMessage: any }>());

export const clearSearchResults = createAction('[Search] Clear Search Results');

export const setGridColumnCount = createAction('[Search] Grid Column Count', props<{ count: number }>());
export const setFiltersState = createAction('[Filter] Set Filters State', props<{ filtersState: FiltersState }>());

export const selectProductsWithFiles = createAction(
  '[Products] Select Products With Files',
  props<{ productFiles: Product[] }>()
);
export const removeSelectedProductsWithFiles = createAction(
  '[Products] Remove Selected Products With Files',
  props<{ productIds: number[] }>()
);
export const clearSelectedProductsWithFiles = createAction('[Products] Clear Selected Products With Files');
