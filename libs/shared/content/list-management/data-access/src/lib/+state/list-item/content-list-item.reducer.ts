import { createReducer, on } from '@ngrx/store';
import * as  ListItemActions  from './content-list-item.actions';

export interface ContentListItemState {
  isAddItemSpinnerVisible: boolean;
}

export const initialState: ContentListItemState = {
  isAddItemSpinnerVisible: false,
};

export const contentListItemReducer = createReducer<ContentListItemState>(
  initialState,
  on(ListItemActions.itemSelectedToAdd, (state) => ({
    ...state,
    isAddItemSpinnerVisible: true,
  })),
  on(
    ListItemActions.itemResolveFailure,
    ListItemActions.itemAddedToListSuccess,
    ListItemActions.itemAddedToListFailure,
    (state) => ({
      ...state,
      isAddItemSpinnerVisible: false,
    })
  )
);
