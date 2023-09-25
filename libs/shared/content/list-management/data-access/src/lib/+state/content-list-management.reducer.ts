import { Action, ActionReducer, INIT, createReducer, on } from '@ngrx/store';
import * as ContentListManagementActions from './content-list-management.actions';
import { ContentList, ListItem } from '@hcworkspace/shared/content/list-management/model';
import cloneDeep from 'lodash/cloneDeep';

export const CONTENT_LIST_MANAGEMENT_FEATURE_KEY = 'contentListManagement';

export interface ContentListManagementState {
  contentLists: ContentList[];
  selectedContentList: ContentList;
  contentListsLoaded?: boolean;
  categories: string[];
  items: ListItem[];
  itemsLoaded?: boolean;
}

export interface ContentListManagementPartialState {
  readonly [CONTENT_LIST_MANAGEMENT_FEATURE_KEY]: ContentListManagementState;
}

export const initialState: ContentListManagementState = {
  contentLists: [],
  selectedContentList: undefined,
  contentListsLoaded: false,
  categories: [],
  items: [],
  itemsLoaded: false,
};

const contentListManagementReducer = createReducer(
  initialState,
  on(ContentListManagementActions.categoriesUpdated, (state, action) => ({
    ...state,
    categories: [...action.categories],
    contentListsLoaded: false,
    selectedContentList: undefined,
    items: [],
    itemsLoaded: false,
  })),
  on(ContentListManagementActions.selectedContentListUpdated, (state, action) => ({
    ...state,
    selectedContentList: action.selectedContentList,
    itemsLoaded: false,
  })),
  on(ContentListManagementActions.loadRootContentListsSuccess, (state, action) => ({
    ...state,
    contentLists: [...action.loadedContentLists],
    contentListsLoaded: true,
  })),
  on(ContentListManagementActions.loadContentSubListsSuccess, (state, action) => ({
    ...state,
    contentLists: [...state.contentLists, ...action.loadedContentLists],
    contentListsLoaded: true,
  })),
  on(ContentListManagementActions.contentListAddedSuccess, (state, action) => {
    const updatedLists = cloneDeep(state.contentLists) as ContentList[];
    updatedLists.push(action.contentList);

    const parentIndex = updatedLists.findIndex((list) => list.id === action.contentList.parentId);

    if (parentIndex !== -1) {
      updatedLists[parentIndex].hasChildren = true;
    }

    return {
      ...state,
      contentLists: updatedLists,
    };
  }),
  on(ContentListManagementActions.loadItemsSuccess, (state, action) => ({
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
