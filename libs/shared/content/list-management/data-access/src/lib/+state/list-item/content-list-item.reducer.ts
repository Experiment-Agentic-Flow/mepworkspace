import { createReducer, on } from '@ngrx/store';
import * as ContentListItemActions from './content-list-item.actions';

export interface ContentListItemState {
  isAddItemSpinnerVisible: boolean;
  sanitizedCount: number;
  isSanitizedItemChanged: boolean;
}

export const initialState: ContentListItemState = {
  isAddItemSpinnerVisible: false,
  sanitizedCount: 0,
  isSanitizedItemChanged: false,
};

export const contentListItemReducer = createReducer<ContentListItemState>(
  initialState,
  on(ContentListItemActions.itemSelectedToAdd, (state) => ({
    ...state,
    isAddItemSpinnerVisible: true,
  })),
  on(
    ContentListItemActions.itemResolveFailure,
    ContentListItemActions.itemAddedToListSuccess,
    ContentListItemActions.itemAddedToListFailure,
    (state) => ({
      ...state,
      isAddItemSpinnerVisible: false,
    })
  ),
  on(ContentListItemActions.sanitizedItemsCountSuccess, (state, action) => ({
    ...state,
    sanitizedCount: action.sanitizedCount,
  })),
  on(ContentListItemActions.setSanitizedItemChanged, (state) => ({
    ...state,
    isSanitizedItemChanged: true,
  })),
  on(ContentListItemActions.resetSanitizedItemChanged, ContentListItemActions.loadItemsFailure, (state) => ({
    ...state,
    isSanitizedItemChanged: false,
  }))
);
