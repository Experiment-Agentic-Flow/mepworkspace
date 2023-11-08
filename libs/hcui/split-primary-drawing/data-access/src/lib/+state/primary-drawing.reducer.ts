import { Action, createReducer, on } from '@ngrx/store';
import * as primaryDrawingActions from './primary-drawing.actions';

export const SPLIT_PRIMARY_DRAWING_FEATURE_KEY = 'PrimaryDrawing';

export interface PrimaryDrawingState {
  isDetached: boolean;
}

export interface PrimaryDrawingPartialState {
  readonly [SPLIT_PRIMARY_DRAWING_FEATURE_KEY]: PrimaryDrawingState;
}

export const initialState: PrimaryDrawingState = {
  isDetached: false,
};

const reducer = createReducer(
  initialState,
  on(primaryDrawingActions.primaryDrawingDetached, (state) => ({
    ...state,
    isDetached: true,
  })),
  on(primaryDrawingActions.primaryDrawingCombined, (state) => ({
    ...state,
    isDetached: false,
  }))
);

export function primaryDrawingReducer(state: PrimaryDrawingState | undefined, action: Action) {
  return reducer(state, action);
}
