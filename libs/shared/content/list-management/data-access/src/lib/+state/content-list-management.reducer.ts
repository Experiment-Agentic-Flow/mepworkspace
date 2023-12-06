import { Action, ActionReducer, INIT, createReducer, on, select } from '@ngrx/store';
import * as ContentListManagementActions from './content-list-management.actions';
import { ContentList, ContentListItem } from '@hcworkspace/shared/content/list-management/model';
import cloneDeep from 'lodash/cloneDeep';

export const CONTENT_LIST_MANAGEMENT_FEATURE_KEY = 'contentListManagement';

export interface ContentListManagementState {
  lists: ContentList[];
  selectedList: ContentList;
  listsLoaded?: boolean;
  categories: string[];
  isSpinnerVisible: boolean;
}

export interface ContentListManagementPartialState {
  readonly [CONTENT_LIST_MANAGEMENT_FEATURE_KEY]: ContentListManagementState;
}

export const initialState: ContentListManagementState = {
  lists: [],
  selectedList: undefined,
  listsLoaded: false,
  categories: [],
  isSpinnerVisible: false,
};

const contentListManagementReducer = createReducer(
  initialState,
  on(ContentListManagementActions.categoriesUpdated, (state, action) => ({
    ...state,
    categories: [...action.categories],
    lists: [],
    listsLoaded: false,
    selectedList: undefined,
    isSpinnerVisible: true,
  })),
  on(ContentListManagementActions.listSelected, (state, action) => ({
    ...state,
    selectedList: action.selectedList,
  })),
  on(ContentListManagementActions.listsLoaded, (state) => ({
    ...state,
    isSpinnerVisible: true,
  })),
  on(ContentListManagementActions.listsLoadedSuccess, (state, action) => ({
    ...state,
    lists: [...state.lists, ...action.loadedLists],
    listsLoaded: true,
    isSpinnerVisible: false,
  })),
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
    updatedLists.push(action.list);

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
    const listIndex = updatedLists.findIndex((list) => list.id === action.listId);
    updatedLists[listIndex].description = action.newDescription;
    const selectedList = updatedLists[listIndex];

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
    ...state,
    lists: action.loadedLists,
    isSpinnerVisible: false,
  })),
  on(ContentListManagementActions.listsReloadedFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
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
