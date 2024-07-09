import { createReducer, on } from '@ngrx/store';
import * as  ContentListItemActions  from './content-list-item.actions';

export interface ContentListItemState {
  isAddItemSpinnerVisible: boolean;
  customData: any[];
}

export const initialState: ContentListItemState = {
  isAddItemSpinnerVisible: false,
  customData: [],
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
  on(ContentListItemActions.loadCustomDataSuccess, (state, action) => ({
    ...state,
    customData: action.customData
  })),
);
