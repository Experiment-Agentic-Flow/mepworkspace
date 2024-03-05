import { Action, ActionReducer, INIT, createReducer, on } from '@ngrx/store';
import * as ContentListManagementActions from './content-list-management.actions';
import { ContentList, ContentListItem, ContentListTreeState, ResolvedListItem } from '@hcworkspace/shared/content/list-management/model';
import cloneDeep from 'lodash/cloneDeep';

export const CONTENT_LIST_MANAGEMENT_FEATURE_KEY = 'contentListManagement';

export interface ContentListManagementState {
  createdItem: ContentListItem,
  itemCreatedFailure: { item: ResolvedListItem },
  error: string
  lists: ContentList[];
  listItems: ContentListItem[],
  selectedList: ContentList;
  expandedListIds: string[];
  listsLoaded?: boolean;
  categories: string[];
  isSpinnerVisible: boolean;
  contentListTreeStatesByCategory: { [key: string]: ContentListTreeState };
}

export interface ContentListManagementPartialState {
  readonly [CONTENT_LIST_MANAGEMENT_FEATURE_KEY]: ContentListManagementState;
}

export const initialState: ContentListManagementState = {
  lists: [],
  listItems: [],
  createdItem: null,
  itemCreatedFailure: undefined,
  error: null,
  selectedList: null,
  expandedListIds: [],
  listsLoaded: false,
  categories: [],
  isSpinnerVisible: false,
  contentListTreeStatesByCategory: {},
};

const contentListManagementReducer = createReducer(
  initialState,
  on(ContentListManagementActions.loadLists, (state, action) => {
    const contentListTreeState = {
      selectedListId: state.selectedList?.id,
      expandedListIds: state.expandedListIds,
    };
    let contentListTreeStatesByCategory = { ...state.contentListTreeStatesByCategory };
    contentListTreeStatesByCategory[state.categories.join()] = contentListTreeState;

    return {
      ...state,
      categories: [...action.categories],
      lists: [],
      listItems: [],
      listsLoaded: false,
      selectedList: undefined,
      expandedListIds: [],
      isSpinnerVisible: true,
      contentListTreeStatesByCategory: contentListTreeStatesByCategory,
    };
  }),
  on(ContentListManagementActions.listSelected, (state, action) => ({
    ...state,
    selectedList: action.selectedList,
    listItems: [],
    newItem: null
  })),
  on(ContentListManagementActions.listCollapsed, (state, action) => {
    const descendants = getDescendants(state.lists, action.listId);
    const expandedListIds = state.expandedListIds.filter(
      (id) => !descendants.find((descendant) => descendant.id === id) && id !== action.listId
    );
    return {
      ...state,
      lists: state.lists.filter((list) => !descendants.find((descendant) => descendant.id === list.id)),
      expandedListIds: expandedListIds,
      selectedList: descendants.find((list) => list.id === state.selectedList?.id)
        ? state.lists.find((list) => list.id === action.listId)
        : state.selectedList,
    };
  }),
  on(ContentListManagementActions.listExpanded, (state, action) => ({
    ...state,
    isSpinnerVisible: true,
    expandedListIds: [...state.expandedListIds, action.listId],
  })),
  on(ContentListManagementActions.expandedListsLoadedSuccess, (state, action) => {
    const lists = [...state.lists, ...action.loadedLists];
    const contentListTreeState = state.contentListTreeStatesByCategory[state.categories.join()];
    const selectedList = contentListTreeState
      ? lists.find((list) => list.id === contentListTreeState.selectedListId)
      : state.selectedList;
    const expandedListIds = contentListTreeState ? contentListTreeState.expandedListIds : state.expandedListIds;

    return {
      ...state,
      lists: lists,
      listsLoaded: true,
      isSpinnerVisible: false,
      selectedList: selectedList,
      expandedListIds: expandedListIds,
    };
  }),
  on(ContentListManagementActions.listsLoadedSuccess, (state, action) => {
    return {
      ...state,
      lists: [...state.lists, ...action.loadedLists],
      listsLoaded: true,
      isSpinnerVisible: false,
    };
  }),
  on(ContentListManagementActions.listsLoadedFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(ContentListManagementActions.listAdded, (state) => ({
    ...state,
    isSpinnerVisible: true,
  })),
  on(ContentListManagementActions.listAddedSuccess, (state, action) => {
    const updatedLists = cloneDeep(state.lists) as ContentList[];
    if (state.expandedListIds.includes(action.list.parentId) || action.list.parentId === null) {
      updatedLists.push(action.list);
    }

    const parentIndex = updatedLists.findIndex((list) => list.id === action.list.parentId);
    if (parentIndex !== -1) {
      updatedLists[parentIndex].hasChildren = true;
    }

    return {
      ...state,
      lists: updatedLists,
      isSpinnerVisible: false,
    };
  }),
  on(ContentListManagementActions.listAddedFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(ContentListManagementActions.listDeleted, (state) => ({
    ...state,
    isSpinnerVisible: true,
  })),
  on(ContentListManagementActions.listDeletedSuccess, (state) => ({
    ...state,
    selectedList: undefined,
    isSpinnerVisible: false,
  })),
  on(ContentListManagementActions.listDeletedFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(ContentListManagementActions.listMoved, (state) => ({
    ...state,
    isSpinnerVisible: true,
  })),
  on(ContentListManagementActions.listMovedFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(ContentListManagementActions.listMovedDuplicateNameFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(ContentListManagementActions.listRenamed, (state) => ({
    ...state,
    isSpinnerVisible: true,
  })),
  on(ContentListManagementActions.listRenamedSuccess, (state, action) => {
    const updatedLists = cloneDeep(state.lists) as ContentList[];
    const selectedList = updatedLists.find((list) => list.id === action.listId);
    selectedList.description = action.newDescription;

    return {
      ...state,
      lists: updatedLists,
      selectedList: selectedList,
      isSpinnerVisible: false,
    };
  }),
  on(ContentListManagementActions.listRenamedFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(ContentListManagementActions.listsReloadedSuccess, (state, action) => ({
    // TODO: selectedList and expandedListIds should be cleared,
    // otherwise when loadLists will be called again an inconsistent state of the lists will be stored in contentListTreeStatesByCategory
    ...state,
    lists: action.loadedLists,
    isSpinnerVisible: false,
  })),
  on(ContentListManagementActions.listsReloadedFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(ContentListManagementActions.listsItemsLoadSuccess, (state, action) => {
    return {
      ...state,
      listItems: action.items
    }
  }),
  on(ContentListManagementActions.itemCreated, (state) => {
    return {
      ...state,
      createdItem: null,
      itemCreatedFailure: null
    }
  }),
  on(ContentListManagementActions.itemCreatedSuccess, (state, action) => {
    return {
      ...state,
      createdItem: action.item,
      listItems: [...state.listItems, action.item],
      itemCreatedFailure: null
    }
  }),
  on(ContentListManagementActions.itemCreatedFailure, (state, action) => {
    return {
      ...state,
      createdItem: null,
      itemCreatedFailure: { item: action.item }
    }
  })
);

export function getDescendants(lists: ContentList[], listId: string) {
  const descendants: ContentList[] = [];
  const stack: string[] = [listId];

  while (stack.length > 0) {
    const currentId = stack.pop();
    const currentList = lists.find((list) => list.id === currentId);

    if (currentList) {
      if (currentId !== listId) {
        descendants.push(currentList);
      }
      const children = lists.filter((list) => list.parentId === currentId);
      stack.push(...children.map((child) => child.id));
    }
  }

  return descendants;
}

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
