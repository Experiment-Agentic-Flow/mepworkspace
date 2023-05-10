import { createReducer, on } from '@ngrx/store';
import * as TakeoffAction from '../takeoff.actions';

export interface TakeoffDetailState { }

export const initialDetailState: TakeoffDetailState = {
  itemId: undefined,
  description: undefined,
  itemType: undefined
};

export const takeoffDetailReducer = createReducer<TakeoffDetailState>(
  initialDetailState,
  on(TakeoffAction.takeoffContentLoading, (state, action) => ({
    ...initialDetailState,
    itemId: action.itemId,
  }))
);