import { Action, ActionReducer, INIT, createReducer, on } from '@ngrx/store';
import * as ContentListManagementActions from './content-list-management.actions';
import { ContentList, ListItem } from '@hcworkspace/shared/content/list-management/model';
import cloneDeep from 'lodash/cloneDeep';

export const CONTENT_LIST_MANAGEMENT_FEATURE_KEY = 'contentListManagement';

export interface ContentListManagementState {
  lists: ContentList[];
  selectedList: ContentList;
  listsLoaded?: boolean;
  categories: string[];
  items: ListItem[];
  itemsLoaded?: boolean;
}

export interface ContentListManagementPartialState {
  readonly [CONTENT_LIST_MANAGEMENT_FEATURE_KEY]: ContentListManagementState;
}

export const initialState: ContentListManagementState = {
  lists: [],
  selectedList: undefined,
  listsLoaded: false,
  categories: [],
  items: [],
  itemsLoaded: false,
};

const contentListManagementReducer = createReducer(
  initialState,
  on(ContentListManagementActions.categoriesUpdated, (state, action) => ({
    ...state,
    categories: [...action.categories],
    lists: [],
    listsLoaded: false,
    selectedList: undefined,
    items: [],
    itemsLoaded: false,
  })),
  on(ContentListManagementActions.listSelected, (state, action) => ({
    ...state,
    selectedList: action.selectedList,
    itemsLoaded: false,
  })),
  on(ContentListManagementActions.listsLoadedSuccess, (state, action) => ({
    ...state,
    lists: [...state.lists, ...action.loadedLists],
    listsLoaded: true,
  })),
  on(ContentListManagementActions.listAddedSuccess, (state, action) => {
    const updatedLists = cloneDeep(state.lists) as ContentList[];
    updatedLists.push(action.list);

    const parentIndex = updatedLists.findIndex((list) => list.id === action.list.parentId);
    if (parentIndex !== -1) {
      updatedLists[parentIndex].hasChildren = true;
    }

    return {
      ...state,
      lists: updatedLists,
    };
  }),
  on(ContentListManagementActions.listDeletedSuccess, (state, action) => {
    const updatedLists = cloneDeep(state.lists) as ContentList[];

    const listToDelete = updatedLists.find((list) => list.id === action.listId);

    if (listToDelete.parentId) {
      const parentOfDeletedList = updatedLists.find((list) => list.id === listToDelete.parentId);
      const parentChildren = updatedLists.filter((list) => list.parentId === parentOfDeletedList.id);

      if (parentOfDeletedList && parentChildren.length === 1) {
        parentOfDeletedList.hasChildren = false;
      }
    }

    const listIdsToDelete = [action.listId];

    while (listIdsToDelete.length > 0) {
      const listIdToDelete = listIdsToDelete.pop();

      const indexToDelete = updatedLists.findIndex((list) => list.id === listIdToDelete);

      if (indexToDelete !== -1) {
        listIdsToDelete.push(
          ...updatedLists.filter((childList) => childList.parentId === listIdToDelete).map((childList) => childList.id)
        );

        updatedLists.splice(indexToDelete, 1);
      }
    }

    return {
      ...state,
      lists: updatedLists,
      selectedList: undefined,
    };
  }),
  on(ContentListManagementActions.itemsLoadedSuccess, (state, action) => ({
    ...state,
    items: action.loadedItems,
    itemsLoaded: true,
  }))
);

export function reducer(state: ContentListManagementState | undefined, action: Action) {
  return contentListManagementReducer(state, action);
}

const clearStateActionTypes = [ContentListManagementActions.clearState.type] as string[];
export const clearFeatureState = <T>(reducer: ActionReducer<T, Action>) => {
  return (state: T, action: Action) => {
    if (clearStateActionTypes.includes(action?.type)) {
      return reducer(undefined, { type: INIT });
    }
    return reducer(state, action);
  };
};
