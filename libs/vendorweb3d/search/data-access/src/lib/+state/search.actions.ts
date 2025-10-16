import { createAction, props } from '@ngrx/store';
import { PaginatedProduct, TreeNode } from '@hcworkspace/vendorweb3d/search/model';
import { ProductDetails } from '@hcworkspace/vendorweb3d/shared/model';
import { Schedule } from '@hcworkspace/vendorweb3d/search/model';
import { FilterParam, Filters, FiltersState } from '@hcworkspace/vendorweb3d/search/model';
import { Vendorweb3dSearchState } from './search.reducer';

export const loadTreeData = createAction(
  '[TreeView] Load Tree Data', 
  props<{ isBasicTreeStructure: boolean }>()
);

export const loadTreeDataSuccess = createAction(
  '[TreeView] Load Tree Data Success', 
  props<{ nodes: TreeNode[] }>()
);

export const loadTreeDataFailure = createAction(
  '[TreeView] Load Tree Data Failure', 
  props<{ errorMessage: any }>()
);

export const selectSchedule = createAction(
  '[TreeView] Select Schedule',
  props<{ selectedSchedule: Schedule }>()
);

export const clearSelectedSchedule = createAction('[TreeView] Clear Selected Schedule');

export const toggleTreeView = createAction(
  '[TreeView] Toggle Tree View',
  props<{ toggleTreeView: boolean }>()
);

export const toggleTreeViewBasicStructure = createAction(
  '[TreeView] Toggle Tree View Basic Structure',
  props<{ isBasicTreeStructure: boolean }>()
);

export const resetToggleTreeView = createAction('[TreeView] Reset Toggle Tree View');

export const searchEffectsInit = createAction('[Search] Init');

export const updateSearchState = createAction(
  '[Search] Update State',
  props<{ restoredState: Vendorweb3dSearchState }>()
);
export const resetState = createAction('[Search] Reset Search State');

export const loadProducts = createAction(
  '[Search] Load Products',
  props<{ mode: string; searchWords: string; pageSize: number; pageNumber: number; filters?: FilterParam[] }>()
);

export const loadProductsSuccess = createAction(
  '[Search] Load Products Success',
  props<{ products: PaginatedProduct; mode: string; filters: Filters }>()
);

export const loadProductsFailure = createAction(
  '[Search] Load Products Failure',
  props<{ errorMessage: any }>()
);

export const loadProductSuggestions = createAction(
  '[Search] Load Product Suggestions',
  props<{ searchWords: string, filters?: FilterParam[] }>()
);

export const loadProductSuggestionsSuccess = createAction(
  '[Search] Load Product Suggestions Success',
  props<{ suggestions: ProductDetails[] }>()
);

export const loadProductSuggestionsFailure = createAction(
  '[Search] Load Product Suggestions Failure',
  props<{ errorMessage: any }>()
);

export const setProductViewType = createAction(
  '[Search] Set Product View Type', 
  props<{ viewType: string }>()
);

export const clearSearchResults = createAction('[Search] Clear Search Results');

export const setFiltersState = createAction(
  '[Filter] Set Filters State',
  props<{ filtersState: FiltersState }>()
);

export const selectProductsWithFiles = createAction(
  '[Products] Select Products With Files',
  props<{ productFiles: ProductDetails[] }>()
);

export const removeSelectedProductsWithFiles = createAction(
  '[Products] Remove Selected Products With Files',
  props<{ productIds: number[] }>()
);

export const clearSelectedProductsWithFiles = createAction('[Products] Clear Selected Products With Files');
