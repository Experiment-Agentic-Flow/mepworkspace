import { ContentList, ContentListTreeState } from '@hcworkspace/shared/content/list-management/model';
import { createReducer, on } from '@ngrx/store';
import * as ContentListItemActions from './content-list.actions';
import cloneDeep from 'lodash/cloneDeep';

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
  on(ContentListItemActions.loadLists, (state, action) => {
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
  on(ContentListItemActions.listSelected, (state, action) => ({
    ...state,
    selectedList: action.selectedList,
  })),
  on(ContentListItemActions.listCollapsed, (state, action) => {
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
  on(ContentListItemActions.listExpanded, (state, action) => ({
    ...state,
    isSpinnerVisible: true,
    expandedListIds: [...state.expandedListIds, action.listId],
  })),
  on(ContentListItemActions.expandedListsLoadedSuccess, (state, action) => {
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
  on(ContentListItemActions.listsLoadedSuccess, (state, action) => {
    return {
      ...state,
      lists: [...state.lists, ...action.loadedLists],
      listsLoaded: true,
      isSpinnerVisible: false,
    };
  }),
  on(ContentListItemActions.listsLoadedFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(ContentListItemActions.listAdded, (state) => ({
    ...state,
    isSpinnerVisible: true,
  })),
  on(ContentListItemActions.listAddedSuccess, (state, action) => {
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
  on(ContentListItemActions.listAddedDuplicateNameFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(ContentListItemActions.listAddedFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(ContentListItemActions.listDeleted, (state) => ({
    ...state,
    isSpinnerVisible: true,
  })),
  on(ContentListItemActions.listDeletedSuccess, (state) => ({
    ...state,
    selectedList: undefined,
    isSpinnerVisible: false,
  })),
  on(ContentListItemActions.listDeletedFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(ContentListItemActions.listMoved, (state) => ({
    ...state,
    isSpinnerVisible: true,
  })),
  on(ContentListItemActions.listMovedFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(ContentListItemActions.listMovedDuplicateNameFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(ContentListItemActions.listRenamed, (state) => ({
    ...state,
    isSpinnerVisible: true,
  })),
  on(ContentListItemActions.listRenamedSuccess, (state, action) => {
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
  on(ContentListItemActions.listRenamedDuplicateNameFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(ContentListItemActions.listRenamedFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(ContentListItemActions.listsReloadedSuccess, (state, action) => ({
    // TODO: selectedList and expandedListIds should be cleared,
    // otherwise when loadLists will be called again an inconsistent state of the lists will be stored in contentListTreeStatesByCategory
    ...state,
    lists: action.loadedLists,
    isSpinnerVisible: false,
  })),
  on(ContentListItemActions.listsReloadedFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  }))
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
