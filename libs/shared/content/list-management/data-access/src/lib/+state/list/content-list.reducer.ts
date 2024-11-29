import { ContentList, ContentListTreeState } from '@hcworkspace/shared/content/list-management/model';
import { createReducer, on } from '@ngrx/store';
import * as ContentListActions from './content-list.actions';
import * as ContextActions from '../context/context.actions';
import { cloneDeep } from 'lodash';

export interface ContentListState {
  lists: ContentList[];
  selectedList: ContentList;
  expandedListIds: string[];
  listsLoaded?: boolean;
  categories: string[];
  isSpinnerVisible: boolean;
  isAddItemSpinnerVisible: boolean;
  contentListTreeStatesByCategory: { [key: string]: ContentListTreeState };
}

export const initialState: ContentListState = {
  lists: [],
  selectedList: undefined,
  expandedListIds: [],
  listsLoaded: false,
  categories: [],
  isSpinnerVisible: false,
  isAddItemSpinnerVisible: false,
  contentListTreeStatesByCategory: {},
};

export const contentListReducer = createReducer<ContentListState>(
  initialState,
  on(ContentListActions.loadLists, (state, action) => {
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
      listsLoaded: false,
      selectedList: undefined,
      expandedListIds: [],
      isSpinnerVisible: true,
      contentListTreeStatesByCategory: contentListTreeStatesByCategory,
    };
  }),
  on(ContextActions.clearSanitizedView, (state) => {
    return {
      ...state,
      lists: [],
      listsLoaded: false,
      selectedList: undefined,
      expandedListIds: [],
      isSpinnerVisible: true,
    };
  }),
  on(ContentListActions.listSelected, (state, action) => ({
    ...state,
    selectedList: action.selectedList,
  })),
  on(ContentListActions.listCollapsed, (state, action) => {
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
  on(ContentListActions.listExpanded, (state, action) => ({
    ...state,
    isSpinnerVisible: true,
    expandedListIds: [...state.expandedListIds, action.listId],
  })),
  on(ContentListActions.expandedListsLoadedSuccess, (state, action) => {
    const lists = [...action.loadedLists];
    let expandedListIds = [...state.expandedListIds];
    let selectedList = lists.find((list) => list.id === state.selectedList?.id);
    if (expandedListIds.length === 0 && selectedList === undefined) {
      //current state was reset(loadLists action was dispatched)
      const contentListTreeState = state.contentListTreeStatesByCategory[state.categories.join()];
      if (contentListTreeState) {
        selectedList = lists.find((list) => list.id === contentListTreeState.selectedListId);
        expandedListIds = contentListTreeState.expandedListIds;
      }
    }

    return {
      ...state,
      lists: lists,
      listsLoaded: true,
      isSpinnerVisible: false,
      selectedList: selectedList,
      expandedListIds: expandedListIds,
    };
  }),
  on(ContentListActions.listsLoadedSuccess, ContextActions.clearSanitizedViewSuccess, (state, action) => {
    return {
      ...state,
      lists: [...state.lists, ...action.loadedLists],
      listsLoaded: true,
      isSpinnerVisible: false,
    };
  }),
  on(
    ContentListActions.listsLoadedFailure,
    ContentListActions.sanitizedListsLoadedFailure,
    ContextActions.clearSanitizedViewFailure,
    (state) => ({
      ...state,
      isSpinnerVisible: false,
    })
  ),
  on(ContentListActions.listAdded, (state) => ({
    ...state,
    isSpinnerVisible: true,
  })),
  on(ContentListActions.listAddedSuccess, (state, action) => {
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
  on(ContentListActions.listAddedDuplicateNameFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(ContentListActions.listAddedFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(ContentListActions.listDeleted, (state) => ({
    ...state,
    isSpinnerVisible: true,
  })),
  on(ContentListActions.listDeletedSuccess, (state, action) => {
    const deletedList = state.lists.find((list) => list.id === action.listId);
    const descendants = getDescendants(state.lists, deletedList.id);
    let expandedListIds = state.expandedListIds.filter(
      (id) => !descendants.find((descendant) => descendant.id === id) && id !== deletedList.id
    );
    if (state.lists.filter((list) => list.parentId === deletedList.parentId).length === 1) {
      expandedListIds = expandedListIds.filter((id) => id !== deletedList.parentId);
    }

    return {
      ...state,
      expandedListIds: expandedListIds,
      selectedList: undefined,
      isSpinnerVisible: true,
    };
  }),
  on(ContentListActions.listDeletedFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(ContentListActions.listMoved, (state) => ({
    ...state,
    isSpinnerVisible: true,
  })),
  on(ContentListActions.listMovedSuccess, (state, action) => {
    const movedList = state.lists.find((list) => list.id === action.listId);
    const expandedListIds =
      state.lists.filter((list) => list.parentId === movedList.parentId).length === 1
        ? state.expandedListIds.filter((id) => id !== movedList.parentId)
        : state.expandedListIds;

    return {
      ...state,
      expandedListIds: expandedListIds,
      isSpinnerVisible: true,
    };
  }),
  on(ContentListActions.listMovedFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(ContentListActions.listMovedDuplicateNameFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(ContentListActions.listRenamed, (state) => ({
    ...state,
    isSpinnerVisible: true,
  })),
  on(ContentListActions.listRenamedSuccess, (state, action) => {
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
  on(ContentListActions.listRenamedDuplicateNameFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(ContentListActions.listRenamedFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(ContextActions.showSanitizedContent, (state) => ({
    ...state,
    expandedListIds: [],
    contentListTreeStatesByCategory: {},
    lists: [],
    listsLoaded: false,
    selectedList: undefined,
    isSpinnerVisible: true,
  })),
  on(ContentListActions.sanitizedListsLoadedSuccess, (state, action) => {
    let expandedListIds = [...state.expandedListIds];
    let selectedList = undefined;
    let isSpinnerVisible = false;

    if (action.loadedLists[0].hasChildren) {
      expandedListIds = [...state.expandedListIds, action.loadedLists[0].id];
      isSpinnerVisible = true;
    } else {
      selectedList = action.loadedLists[0];
    }

    return {
      ...state,
      lists: [...state.lists, ...action.loadedLists],
      listsLoaded: true,
      isSpinnerVisible,
      expandedListIds,
      selectedList,
    };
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
