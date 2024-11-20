import { Action, ActionReducer, INIT, combineReducers, createFeatureSelector } from '@ngrx/store';
import { ContentListItemState, contentListItemReducer } from './list-item/content-list-item.reducer';
import { ContentListState, contentListReducer } from './list/content-list.reducer';
import * as ContentListManagementActions from './content-list-management.actions';

export const CONTENT_LIST_MANAGEMENT_FEATURE_KEY = 'contentListManagement';
export const getContentListManagementState = createFeatureSelector<ContentListManagementState>(
  CONTENT_LIST_MANAGEMENT_FEATURE_KEY
);

export interface ContentListManagementPartialState {
  readonly [CONTENT_LIST_MANAGEMENT_FEATURE_KEY]: ContentListManagementState;
}

export interface ContentListManagementState {
  list: ContentListState;
  listItems: ContentListItemState;
  showSanitizedContent: boolean;
}

export const contentListManagementReducer = combineReducers<ContentListManagementState>({
  list: contentListReducer,
  listItems: contentListItemReducer,
  showSanitizedContent: (state = false, action: Action) => {
    switch (action.type) {
      case ContentListManagementActions.showSanitizedContent.type:
        return true;
      default:
        return state;
    }
  },
});

const clearStateActionTypes = [ContentListManagementActions.clearState.type] as string[];
export const clearFeatureState = <T>(reducer: ActionReducer<T, Action>) => {
  return (state: T, action: Action) => {
    if (clearStateActionTypes.includes(action?.type)) {
      return reducer(undefined, { type: INIT });
    }
    return reducer(state, action);
  };
};
