import { createAction, props } from '@ngrx/store';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { TreeNode } from 'libs/vendorweb3d/search/model/src/lib/models/tree.model';

export const loadTreeData = createAction('[TreeView] Load Tree Data');
export const loadTreeDataSuccess = createAction('[TreeView] Load Tree Data Success', props<{ nodes: TreeNode[] }>());
export const loadTreeDataFailure = createAction('[TreeView] Load Tree Data Failure', props<{ errorMessage: any }>());

export const loadTreeChildrenData = createAction('[TreeView] Load Tree Children Data', props<{ parentId: number }>());

export const selectSchedule = createAction('[Tree] Select Schedule', props<{ path: string }>());

export const toggleTreeView = createAction('[TreeView] Toggle Tree View', props<{ toggleTreeView: boolean }>());

export const setSearchBreadcrumbs = createAction(
  '[Search] Set Search BreadCrumbs',
  props<{ searchBreadcrumbs: Breadcrumb[] }>()
);

export const addNewBreadcrumb = createAction('[Search] Add New Breadcrumb', props<{ searchBreadcrumb: Breadcrumb }>());

export const searchBreadcrumbsChanged = createAction('[Search] Search Breadcrumbs Changed', props<{ index: number }>());
