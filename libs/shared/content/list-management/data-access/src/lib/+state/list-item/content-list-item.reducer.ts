import { createReducer, on } from '@ngrx/store';
import * as ContentListItemActions from './content-list-item.actions';

export interface ContentListItemState {
  isAddItemSpinnerVisible: boolean;
  sanitizedCount: number;
}

export const initialState: ContentListItemState = {
  isAddItemSpinnerVisible: false,
  sanitizedCount: 0,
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
  }))
);
