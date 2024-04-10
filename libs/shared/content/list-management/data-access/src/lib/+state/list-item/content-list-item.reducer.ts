import { createReducer, on } from '@ngrx/store';
import * as  ContentListItemActions  from './content-list-item.actions';

export interface ContentListItemState {
  isAddItemSpinnerVisible: boolean;
}

export const initialState: ContentListItemState = {
  isAddItemSpinnerVisible: false,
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
  )
);
