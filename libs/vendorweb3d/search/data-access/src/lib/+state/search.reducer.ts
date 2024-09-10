import { createReducer, on } from '@ngrx/store';
import * as searchActions from './search.actions';
import { TreeNode } from 'libs/vendorweb3d/search/model/src/lib/models/tree.model';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';

export const SEARCH_FEATURE_KEY = 'search';

export interface Vendorweb3dSearchState {
  treeData: TreeNode[];
  selectedSchedulePath: string | null;
  toggleTreeView: boolean;
  searchBreadcrumbs: Breadcrumb[],
}

export interface SearchPartialState {
  readonly [SEARCH_FEATURE_KEY]: Vendorweb3dSearchState;
}

export const initialState: Vendorweb3dSearchState = {
  treeData: [],
  selectedSchedulePath: null,
  toggleTreeView: true,
  searchBreadcrumbs: [],
};

export const searchReducer = createReducer(
  initialState,
  on(searchActions.loadTreeDataSuccess, (state, { nodes }) => ({
    ...state,
    treeData: nodes,
  })),

  // on(searchActions.loadTreeChildrenDataSuccess, (state, { parentId, children }) => {
  //   const updatedNodes = state.treeData.map(node =>
  //     node.id === parentId ? { ...node, folders: [...(node.folders || []), ...children] } : node
  //   );
  //   return {
  //     ...state,
  //     nodes: updatedNodes,
  //     loading: false
  //   };
  // }),


  on(searchActions.toggleTreeView, (state, { toggleTreeView }) => ({
    ...state,
    toggleTreeView,
  })),
  on(searchActions.selectSchedule, (state, { path }) => ({ ...state, selectedSchedulePath: path })),
  on(searchActions.setSearchBreadcrumbs, (state, { searchBreadcrumbs }) => ({
    ...state,
    searchBreadcrumbs,
  })),
  on(searchActions.addNewBreadcrumb, (state, { searchBreadcrumb }) => {
    const isAlreadyLast = state.searchBreadcrumbs[state.searchBreadcrumbs.length - 1]?.id === searchBreadcrumb.id;
    return {
      ...state,
      searchBreadcrumbs: isAlreadyLast ? state.searchBreadcrumbs : [...state.searchBreadcrumbs, searchBreadcrumb],
    };
  }),
  on(searchActions.searchBreadcrumbsChanged, (state, { index }) => ({
    ...state,
    searchBreadcrumbs: state.searchBreadcrumbs.slice(0, index + 1),
  }))
);
