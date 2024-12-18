import { Action, ActionReducer, INIT, combineReducers, createFeatureSelector } from '@ngrx/store';
import { ContentListItemState, contentListItemReducer } from './list-item/content-list-item.reducer';
import { ContentListState, contentListReducer } from './list/content-list.reducer';
import * as ContentListManagementActions from './content-list-management.actions';
import { contextReducer, ContextState } from './context/context.reducer';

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
  context: ContextState;
}

export const contentListManagementReducer = combineReducers<ContentListManagementState>({
  list: contentListReducer,
  listItems: contentListItemReducer,
  context: contextReducer,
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
