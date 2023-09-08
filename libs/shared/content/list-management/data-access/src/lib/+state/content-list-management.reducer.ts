import { Action, ActionReducer, INIT, createReducer, on } from '@ngrx/store';
import * as ContentListManagementActions from './content-list-management.actions';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';

export const CONTENT_LIST_MANAGEMENT_FEATURE_KEY = 'contentListManagement';

export interface ContentListManagementState {
  contentLists: ContentList[];
  categories: string[];
}

export interface ContentListManagementPartialState {
  readonly [CONTENT_LIST_MANAGEMENT_FEATURE_KEY]: ContentListManagementState;
}

export const initialState: ContentListManagementState = {
  contentLists: [],
  categories: [],
};

const contentListManagementReducer = createReducer(
  initialState,
  on(ContentListManagementActions.categoriesUpdated, (state, action) => ({
    ...state,
    categories: [...action.categories],
  })),
  on(ContentListManagementActions.loadContentListsSuccess, (state, action) => ({
    ...state,
    contentLists: [...action.loadedContentLists],
  })),
  on(ContentListManagementActions.loadContentListsFailure, (state) => ({
    ...state,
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
