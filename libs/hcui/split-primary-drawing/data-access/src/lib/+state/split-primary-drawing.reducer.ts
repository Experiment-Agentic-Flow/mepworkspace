import { Action, createReducer, on } from '@ngrx/store';
import * as primaryDrawingActions from './split-primary-drawing.actions';

export const SPLIT_PRIMARY_DRAWING_FEATURE_KEY = 'primaryDrawing';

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
  on(primaryDrawingActions.splitPrimaryDrawing, (state) => ({
    ...state,
    isDetached: true,
  })),
  on(primaryDrawingActions.combinePrimaryDrawing, (state) => ({
    ...state,
    isDetached: false,
  }))
);

export function primaryDrawingReducer(state: PrimaryDrawingState | undefined, action: Action) {
  return reducer(state, action);
}
