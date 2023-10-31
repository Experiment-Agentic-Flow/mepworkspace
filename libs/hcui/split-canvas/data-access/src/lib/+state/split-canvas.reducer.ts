import { Action, createReducer, on } from '@ngrx/store';
import * as splitCanvasActions from './split-canvas.actions';

export const SPLIT_CANVAS_FEATURE_KEY = 'SplitCanvas';

export interface SplitCanvasState {
  isDetached: boolean;
}

export interface SplitCanvasPartialState {
  readonly [SPLIT_CANVAS_FEATURE_KEY]: SplitCanvasState;
}

export const initialState: SplitCanvasState = {
  isDetached: false,
};

const reducer = createReducer(
  initialState,
  on(splitCanvasActions.isCanvasDetached, (state, { isDetached }) => ({
    ...state,
    isDetached,
  }))
);

export function splitCanvasReducer(state: SplitCanvasState | undefined, action: Action) {
  return reducer(state, action);
}
