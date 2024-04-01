import { createReducer, on } from '@ngrx/store';
import * as  ContentListActions  from './content-list-item.actions';

export interface ContentListItemState {
  isAddItemSpinnerVisible: boolean;
}

export const initialState: ContentListItemState = {
  isAddItemSpinnerVisible: false,
};

export const contentListItemReducer = createReducer<ContentListItemState>(
  initialState,
  on(ContentListActions.itemSelectedToAdd, (state) => ({
    ...state,
    isAddItemSpinnerVisible: true,
  })),
  on(
    ContentListActions.itemResolveFailure,
    ContentListActions.itemAddedToListSuccess,
    ContentListActions.itemAddedToListFailure,
    (state) => ({
      ...state,
      isAddItemSpinnerVisible: false,
    })
  )
);
