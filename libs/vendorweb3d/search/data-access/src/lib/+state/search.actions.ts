import { createAction, props } from '@ngrx/store';
import { TreeNode } from 'libs/vendorweb3d/search/model/src/lib/models/tree.model';

export const loadTreeData = createAction('[TreeView] Load Tree Data');
export const loadTreeDataSuccess = createAction('[TreeView] Load Tree Data Success', props<{ nodes: TreeNode[] }>());
export const loadTreeDataFailure = createAction('[TreeView] Load Tree Data Failure', props<{ errorMessage: any }>());

export const loadTreeChildrenData = createAction('[TreeView] Load Tree Children Data', props<{ parentId: number }>());

export const selectSchedule = createAction('[Tree] Select Schedule', props<{ path: string }>());

export const toggleTreeView = createAction('[TreeView] Toggle Tree View', props<{ toggleTreeView: boolean }>());
