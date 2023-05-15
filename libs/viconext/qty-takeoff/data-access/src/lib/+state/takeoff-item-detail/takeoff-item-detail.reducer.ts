import { createReducer, on } from '@ngrx/store';
import * as takeoffItemDetailAction from './takeoff-item-detail.actions';

export interface TakeoffItemDetailsState {
  itemDescription: string;
  itemType: string;
  isItemDescriptionUniqueError: boolean;
 }

export const initialDetailState: TakeoffItemDetailsState = {
  itemDescription: undefined,
  itemType: undefined,
  isItemDescriptionUniqueError: false
};

export const takeoffItemDetailReducer = createReducer<TakeoffItemDetailsState>(
  initialDetailState,
  on(takeoffItemDetailAction.takeoffItemDescriptionUpdated, (state, action) => ({
    ...state,
    itemDescription: action.value
  })),
  on(takeoffItemDetailAction.takeoffItemTypeUpdated, (state, action) => ({
    ...state,
    itemType: action.value
  })),
  on(takeoffItemDetailAction.setIsItemDescriptionUniqueError, (state, action) => ({
    ...state,
    isItemDescriptionUniqueError: action.isError
  })),
);