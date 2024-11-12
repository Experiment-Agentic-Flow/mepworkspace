import { createReducer, on, Action } from '@ngrx/store';
import * as DrawingCompareActions from './drawing-compare.actions';

export const DRAWING_COMPARE_FEATURE_KEY = 'drawingCompare';

export interface DrawingCompareState {
  showDrawingComparePanel: boolean;
  showNewVersionOverlay: boolean;
  showNewVersionToast: boolean;
  drawingCompareMode: boolean;
}

export interface DrawingComparePartialState {
  readonly [DRAWING_COMPARE_FEATURE_KEY]: DrawingCompareState;
}

export const initialDrawingCompareState: DrawingCompareState = {
  showDrawingComparePanel: false,
  showNewVersionOverlay: false,
  showNewVersionToast: false,
  drawingCompareMode: false,
};

const reducer = createReducer(
  initialDrawingCompareState,
  on(DrawingCompareActions.toggleDrawingCompareSidePanel, (state, action) => ({
    ...state,
    showDrawingComparePanel: action.value
  })),
  on(DrawingCompareActions.toggleNewVersionOverlay, (state, action) => ({
    ...state,
    showNewVersionOverlay: action.value,
  })),
  on(DrawingCompareActions.toggleNewVersionToast, (state, action) => ({
    ...state,
    showNewVersionToast: action.value
  })),
  on(DrawingCompareActions.setDrawingCompareMode, (state, action) => ({
    ...state,
    drawingCompareMode: action.isActive,
  }))
);

export function drawingCompareReducer(state: DrawingCompareState | undefined, action: Action) {
  return reducer(state, action);
}
