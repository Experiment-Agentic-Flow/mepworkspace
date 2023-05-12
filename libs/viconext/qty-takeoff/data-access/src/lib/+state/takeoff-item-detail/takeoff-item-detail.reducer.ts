import { createReducer, on } from '@ngrx/store';
import * as TakeoffAction from '../takeoff.actions';

export interface TakeoffItemDetailsState { }

export const initialDetailState: TakeoffItemDetailsState = {
  description: undefined,
  itemType: undefined
};

export const takeoffItemDetailReducer = createReducer<TakeoffItemDetailsState>(
  initialDetailState,
);