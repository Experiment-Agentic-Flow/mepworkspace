import { Action, ActionReducer, INIT, createReducer, on } from '@ngrx/store';
import * as ContentListManagementActions from './content-list-management.actions';
import { ContentListTreeItem } from '../models/content-list-tree-item';

export const CONTENT_LIST_MANAGEMENT_FEATURE_KEY = 'contentListManagement';

export interface ContentListManagementState {
  expandedListTreeKeys: string[];
  contentListTreeItems: ContentListTreeItem[];
}

export interface ContentListManagementPartialState {
  readonly [CONTENT_LIST_MANAGEMENT_FEATURE_KEY]: ContentListManagementState;
}

export const initialState: ContentListManagementState = {
  expandedListTreeKeys : [],
  contentListTreeItems: [],
};

const contentListManagementReducer = createReducer(
  initialState,
  on(ContentListManagementActions.loadContentListTreeItemsSuccess, (state, action) => ({
    ...state,
    contentListTreeItems: [...state.contentListTreeItems, ...action.loadedContentListTreeItems],
  })),
  on(ContentListManagementActions.loadContentListTreeItemsFailure, (state) => ({
    ...state,
  })),
  on(ContentListManagementActions.addExpandedListTreeKey, (state, action) => {
    return {
      ...state,
      expandedListTreeKeys: [action.listTreeKey, ...state.expandedListTreeKeys],
    };
  }),
  on(ContentListManagementActions.removeExpandedListTreeKey, (state, action) => {
    const index = state.expandedListTreeKeys.findIndex((key) => key === action.listTreeKey);
    const oldExpandedListTreeKeys = [...state.expandedListTreeKeys];
    oldExpandedListTreeKeys.splice(index, 1);
    updateExpandedListTreeKeys(action.listTreeKey, state.contentListTreeItems, oldExpandedListTreeKeys);

    return {
      ...state,
      expandedListTreeKeys: oldExpandedListTreeKeys,
    };
  }),
);

function updateExpandedListTreeKeys(contentListTreeKey: string, contentListTreeItems: ContentListTreeItem[], oldExpandedListTreeKeys: string[]) {
  const childrenListTree = getChildren(contentListTreeKey, contentListTreeItems);

  childrenListTree.forEach((childListTree) => {
    let index = oldExpandedListTreeKeys.findIndex((item) => item === childListTree.id);
    if (index > -1) {
      oldExpandedListTreeKeys.splice(index, 1);
    }
    return updateExpandedListTreeKeys(childListTree.id, contentListTreeItems, oldExpandedListTreeKeys);
  });
}

function getChildren(contentListTreeKey: string, contentListTreeItems: ContentListTreeItem[]): ContentListTreeItem[] {
  const children = contentListTreeItems.filter((obj) => {
    return obj.parentId === contentListTreeKey;
  });
  return children;
}

export function reducer(state: ContentListManagementState | undefined, action: Action) {
  return contentListManagementReducer(state, action);
}

const clearStateActionTypes = [
  ContentListManagementActions.clearState.type,
] as string[];
export const clearFeatureState = <T>(reducer: ActionReducer<T, Action>) => {
  return (state: T, action: Action) => {
    if (clearStateActionTypes.includes(action?.type)) {
      return reducer(undefined, { type: INIT });
    }
    return reducer(state, action);
  };
};
