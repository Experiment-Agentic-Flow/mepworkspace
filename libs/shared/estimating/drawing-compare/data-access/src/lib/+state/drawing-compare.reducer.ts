import { createReducer, on, Action } from '@ngrx/store';
import * as DrawingCompareActions from './drawing-compare.actions';
import { DrawingCompareConfig } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingOverlay, TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';

export const DRAWING_COMPARE_FEATURE_KEY = 'drawingCompare';

export interface DrawingCompareState {
  showNewVersionOverlay: boolean;
  showNewVersionToast: boolean;
  drawingCompareMode: boolean;
  drawingCompareConfig: DrawingCompareConfig,
  realignDrawingOverlay: DrawingOverlay,
  manualAlignmentInProgress: boolean;
  currentDrawingCompareMatrix: TransformMatrix | {};
  isAutoAlignComplete: boolean;
  isDrawingAlignError: boolean;
  drawingComparePanelVisible: boolean;
  activeOverlay: DrawingOverlay;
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
  manualAlignmentInProgress: false,
  currentDrawingCompareMatrix: null,
  isAutoAlignComplete: false,
  isDrawingAlignError: false,
  drawingComparePanelVisible: false,
  activeOverlay: null,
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
  on(DrawingCompareActions.startManualAlignment, (state) => ({
    ...state,
    manualAlignmentInProgress: true,
  })),
  on(DrawingCompareActions.cancelManualAlignment, (state) => ({
    ...state,
    manualAlignmentInProgress: false,
  })),
  on(DrawingCompareActions.manuallyAlignDrawingsSuccess, (state, action) => {
    const [a, b, tx, c, d, ty] = action.matrix;
    return {
      ...state,
      currentDrawingCompareMatrix: { a, b, c, d, tx, ty },
      isDrawingAlignError: false,
    };
  }),
  on(DrawingCompareActions.manualAlignComplete, (state, action) => {
    return {
      ...state,
      currentDrawingCompareMatrix: action.matrix,
      isAutoAlignComplete: true,
      isDrawingAlignError: false,
      manualAlignmentInProgress: false,
    };
  }),
  on(DrawingCompareActions.automaticallyAlignDrawingsSuccess, (state, action) => {
    const [a, b, tx, c, d, ty] = action.matrix;
    return {
      ...state,
      currentDrawingCompareMatrix: { a, b: c, c: b, d, tx, ty },
      isAutoAlignComplete: true,
      isDrawingAlignError: false,
    };
  }),
  on(DrawingCompareActions.automaticallyAlignDrawingsError, (state) => ({
    ...state,
    currentDrawingCompareMatrix: {},
    isDrawingAlignError: true,
  })),
  on(DrawingCompareActions.manuallyAlignDrawingsError, (state) => ({
    ...state,
    currentDrawingCompareMatrix: {},
    isDrawingAlignError: true,
  })),
  on(DrawingCompareActions.resetDrawingCompareMatrix, (state) => ({
    ...state,
    currentDrawingCompareMatrix: null,
    isAutoAlignComplete: false,
    isDrawingAlignError: false,
  })),
  on(DrawingCompareActions.setDrawingComparePanelVisible, (state, action) => ({
    ...state,
    drawingComparePanelVisible: action.visible,
  })),
  on(DrawingCompareActions.setActiveOverlay, (state, action) => ({
    ...state,
    activeOverlay: action.overlay,
  })),
);

export function drawingCompareReducer(state: DrawingCompareState | undefined, action: Action) {
  return reducer(state, action);
}
