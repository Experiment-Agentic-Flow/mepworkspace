import { createReducer, on, Action } from '@ngrx/store';
import * as DrawingCompareActions from './drawing-compare.actions';
import { DrawingCompareConfig } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';

export const DRAWING_COMPARE_FEATURE_KEY = 'drawingCompare';

export interface DrawingCompareState {
  showNewVersionOverlay: boolean;
  showNewVersionToast: boolean;
  drawingCompareMode: boolean;
  drawingCompareConfig: DrawingCompareConfig,
  realignDrawingOverlay: DrawingOverlay,
  manualAlignNext: boolean
}

export interface DrawingComparePartialState {
  readonly [DRAWING_COMPARE_FEATURE_KEY]: DrawingCompareState;
}

export const initialDrawingCompareState: DrawingCompareState = {
  showNewVersionOverlay: false,
  showNewVersionToast: false,
  drawingCompareMode: false,
  drawingCompareConfig: null,
  realignDrawingOverlay: null,
  manualAlignNext: false,
};

const reducer = createReducer(
  initialDrawingCompareState,
  on(DrawingCompareActions.drawingCompareActivated, (state, action) => ({
    ...state,
    drawingCompareConfig: action.drawingCompareConfig,
  })),
  on(DrawingCompareActions.drawingCompareDeactivated, (state) => ({
    ...state,
    drawingCompareConfig: null,
  })),
  on(DrawingCompareActions.manualAlignNext, (state, action) => ({
    ...state,
    manualAlignNext: true,
  })),
  on(DrawingCompareActions.manualAlignNextComplete, (state, action) => ({
    ...state,
    manualAlignNext: false,
  })),
  on(DrawingCompareActions.realignDrawingActivated, (state, action) => ({
    ...state,
    realignDrawingOverlay: action.realignDrawingOverlay,
  })),
  on(DrawingCompareActions.realignDrawingDeactivated, (state) => ({
    ...state,
    realignDrawingOverlay: null,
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
  })),
);

export function drawingCompareReducer(state: DrawingCompareState | undefined, action: Action) {
  return reducer(state, action);
}
