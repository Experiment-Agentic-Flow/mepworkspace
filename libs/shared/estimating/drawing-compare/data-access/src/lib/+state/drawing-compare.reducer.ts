import { createReducer, on, Action } from '@ngrx/store';
import * as DrawingCompareActions from './drawing-compare.actions';
import { DrawingCompareConfig } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { DrawingCompareContext, DrawingCompareContextType } from '@hcworkspace/shared/estimating/drawing-compare/model';

export const DRAWING_COMPARE_FEATURE_KEY = 'drawingCompare';

export interface DrawingCompareState {
  activeContext: DrawingCompareContext;
  showNewVersionOverlay: boolean;
  showNewVersionToast: boolean;
  drawingCompareMode: boolean;
  drawingCompareConfig: DrawingCompareConfig,
  realignDrawingOverlay: DrawingOverlay,
}

export interface DrawingComparePartialState {
  readonly [DRAWING_COMPARE_FEATURE_KEY]: DrawingCompareState;
}

export const initialDrawingCompareState: DrawingCompareState = {
  activeContext: { type: DrawingCompareContextType.None },
  showNewVersionOverlay: false,
  showNewVersionToast: false,
  drawingCompareMode: false,
  drawingCompareConfig: null,
  realignDrawingOverlay: null,
};

const reducer = createReducer(
  initialDrawingCompareState,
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
    activeContext:
      action.isActive
        ? { type: DrawingCompareContextType.Setup }
        : { type: DrawingCompareContextType.None },
  })),
  on(DrawingCompareActions.setDrawingCompareAlignmentMode, (state, action) => ({
    ...state,
    activeContext: { type: action.drawingCompareContextType },
  })),
  on(DrawingCompareActions.setDrawingCompareConfig, (state, action) => ({
    ...state,
    drawingCompareConfig: action.drawingCompareConfig,
  })),
  on(DrawingCompareActions.setRealignDrawingOverlay, (state, action) => ({
    ...state,
    realignDrawingOverlay: action.realignDrawingOverlay,
  })),
);

export function drawingCompareReducer(state: DrawingCompareState | undefined, action: Action) {
  return reducer(state, action);
}
