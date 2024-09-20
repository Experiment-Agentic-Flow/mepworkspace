import { createAction, props } from '@ngrx/store';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { TreeNode } from 'libs/vendorweb3d/search/model/src/lib/models/tree.model';
import { Product } from '@hcworkspace/vendorweb3d/shared/model';
import { MaterialSchedule, Schedule } from 'libs/vendorweb3d/search/model/src/lib/models/schedule.model';

export const loadTreeData = createAction('[TreeView] Load Tree Data');
export const loadTreeDataSuccess = createAction('[TreeView] Load Tree Data Success', props<{ nodes: TreeNode[] }>());
export const loadTreeDataFailure = createAction('[TreeView] Load Tree Data Failure', props<{ errorMessage: any }>());

export const loadMaterialSchedule = createAction('[TreeView] Load Material Schedule', props<{ id: string }>());
export const loadMaterialScheduleSuccess = createAction(
  '[TreeView] Load Material Schedule Success',
  props<{ schedule: MaterialSchedule }>()
);
export const loadMaterialScheduleFailure = createAction(
  '[TreeView] Load Material Schedule Failure',
  props<{ errorMessage: any }>()
);

export const selectSchedule = createAction('[TreeView] Select Schedule', props<{ selectedSchedule: Schedule }>());

export const toggleTreeView = createAction('[TreeView] Toggle Tree View', props<{ toggleTreeView: boolean }>());
export const resetToggleTreeView = createAction('[TreeView] Reset Toggle Tree View');

export const setSearchBreadcrumbs = createAction(
  '[Search] Set Search BreadCrumbs',
  props<{ searchBreadcrumbs: Breadcrumb[] }>()
);

export const projectsEffectsInit = createAction('[Search] Init');

export const addNewBreadcrumb = createAction('[Search] Add New Breadcrumb', props<{ searchBreadcrumb: Breadcrumb }>());

export const searchBreadcrumbsChanged = createAction('[Search] Search Breadcrumbs Changed', props<{ index: number }>());

export const loadProducts = createAction(
  '[Search] Load Products',
  props<{ searchWords: string; startIndex: number; recordCount: number }>()
);

export const loadProductsSuccess = createAction(
  '[Search] Load Products Success',
  props<{
    products: Product[];
    searchWords: string;
    startIndex: number;
    recordCount: number;
  }>()
);

export const loadProductsFailure = createAction('[Search] Load Products Failure', props<{ errorMessage: any }>());

export const clearSearchResults = createAction('[Search] Clear Search Results');

export const setGridColumnCount = createAction('[Search] Grid Column Count', props<{ count: number }>());
