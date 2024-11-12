import { createReducer, on, Action } from '@ngrx/store';
import * as DrawingCompareActions from './drawing-compare.actions';

export const DRAWING_COMPARE_FEATURE_KEY = 'drawingCompare';

export interface DrawingCompareState {
  showNewVersionOverlay: boolean;
  drawingCompareMode: boolean;
}

export interface DrawingComparePartialState {
  readonly [DRAWING_COMPARE_FEATURE_KEY]: DrawingCompareState;
}

export const initialDrawingCompareState: DrawingCompareState = {
  showNewVersionOverlay: false,
  drawingCompareMode: false,
};

const reducer = createReducer(
  initialDrawingCompareState,
  on(DrawingCompareActions.toggleNewVersionOverlay, (state, action) => ({
    ...state,
    showNewVersionOverlay: action.value,
  })),
  on(DrawingCompareActions.setDrawingCompareMode, (state, action) => ({
    ...state,
    drawingCompareMode: action.isActive,
  }))
);

export function drawingCompareReducer(state: DrawingCompareState | undefined, action: Action) {
  return reducer(state, action);
}
