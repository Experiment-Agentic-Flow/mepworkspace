import { Action, ActionReducer, INIT, createReducer, on } from '@ngrx/store';
import * as ContentListManagementActions from './content-list-management.actions';
import { ContentList, ListItem } from '@hcworkspace/shared/content/list-management/model';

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
  on(ContentListManagementActions.loadContentListsSuccess, (state, action) => ({
    ...state,
    contentLists: [...action.loadedContentLists],
    contentListsLoaded: true,
  })),
  on(ContentListManagementActions.loadContentListsFailure, (state) => ({
    ...state,
  })),
  on(ContentListManagementActions.loadItemsSuccess, (state, action) => ({
    ...state,
    items: action.loadedItems,
    itemsLoaded: true,
  })),
  on(ContentListManagementActions.loadItemsFailure, (state) => ({
    ...state,
    items: [],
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
