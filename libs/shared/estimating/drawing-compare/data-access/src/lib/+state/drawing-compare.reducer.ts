import { createReducer, on, Action } from '@ngrx/store';
import * as DrawingCompareActions from './drawing-compare.actions';

export const DRAWING_COMPARE_FEATURE_KEY = 'drawingCompare';

export interface DrawingCompareState {
  newVersionOverlayToggle: boolean;
}

export interface DrawingComparePartialState {
  readonly [DRAWING_COMPARE_FEATURE_KEY]: DrawingCompareState;
}

export const initialDrawingCompareState: DrawingCompareState = {
  newVersionOverlayToggle: false,
};

const reducer = createReducer(
  initialDrawingCompareState,
  on(DrawingCompareActions.toggleNewVersionOverlay, (state, action) => ({
    ...state,
    newVersionOverlayToggle: action.value
  })),
);

export function drawingCompareReducer(state: DrawingCompareState | undefined, action: Action) {
  return reducer(state, action);
}
