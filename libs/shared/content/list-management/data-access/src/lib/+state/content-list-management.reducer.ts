import { Action, ActionReducer, INIT, createReducer, on } from '@ngrx/store';
import * as ContentListManagementActions from './content-list-management.actions';
import { ContentList, ContentListItem } from '@hcworkspace/shared/content/list-management/model';
import cloneDeep from 'lodash/cloneDeep';

export const CONTENT_LIST_MANAGEMENT_FEATURE_KEY = 'contentListManagement';

export interface ContentListManagementState {
  lists: ContentList[];
  selectedList: ContentList;
  listsLoaded?: boolean;
  categories: string[];
  items: ContentListItem[];
  itemsLoaded?: boolean;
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
  items: [],
  itemsLoaded: false,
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
  on(ContentListManagementActions.listDeletedSuccess, (state) => ({
    ...state,
    selectedList: undefined,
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
  on(ContentListManagementActions.listsReloadedSuccess, (state, action) => ({
    ...state,
    lists: action.loadedLists,
    isSpinnerVisible: false,
  })),
  on(ContentListManagementActions.listsReloadedFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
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
