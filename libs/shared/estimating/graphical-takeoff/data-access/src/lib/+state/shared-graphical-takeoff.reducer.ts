import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { CanvasTool, MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { Action, createReducer, on } from '@ngrx/store';
import * as SharedGraphicalTakeoffActions from './shared-graphical-takeoff.actions';

export const SHARED_GRAPHICAL_TAKEOFF_FEATURE_KEY = 'sharedGraphicalTakeoff';

export type PendingCalibration =
  | undefined
  | {
      drawingId: string;
    }
  | PendingWorkspaceCalibration;

export type PendingWorkspaceCalibration = {
  saveCallback: (detailScale?: any) => void;
  cancelCallback: () => void;
};

export interface SharedGraphicalTakeoffState {
  isMigratingCompanyStylesInProgress: boolean;
  showAddImageNoProjectPopup: boolean;
  canvasMode: MODES;
  canvasTool: CanvasTool;
  elevationValue: number;
  setPendingCalibration: PendingCalibration;
  loadedDrawing: Drawing;
  dpi: number;
  mergeMode: boolean;
  splitMode: boolean;
}

export interface SharedGraphicalTakeoffPartialState {
  readonly [SHARED_GRAPHICAL_TAKEOFF_FEATURE_KEY]: SharedGraphicalTakeoffState;
}

export const initialSharedGraphicalTakeoffState: SharedGraphicalTakeoffState = {
  isMigratingCompanyStylesInProgress: false,
  showAddImageNoProjectPopup: false,
  canvasMode: MODES.select,
  canvasTool: undefined,
  elevationValue: 0,
  setPendingCalibration: undefined,
  loadedDrawing: null,
  dpi: 96,
  mergeMode: false,
  splitMode: false,
};

const reducer = createReducer(
  initialSharedGraphicalTakeoffState,
  on(SharedGraphicalTakeoffActions.setCanvasTool, (state, action) => {
    return { ...state, canvasTool: action.canvasTool, mergeMode: false, splitMode: false };
  }),
  on(SharedGraphicalTakeoffActions.resetActiveTool, (state) => {
    return { ...state, canvasTool: undefined };
  }),
  on(SharedGraphicalTakeoffActions.migrateCompanyStyles, (state) => {
    return { ...state, isMigratingCompanyStylesInProgress: true };
  }),
  on(SharedGraphicalTakeoffActions.migrateCompanyStylesSuccess, (state) => {
    return { ...state, isMigratingCompanyStylesInProgress: false };
  }),
  on(SharedGraphicalTakeoffActions.migrateCompanyStylesFailure, (state) => {
    return { ...state, isMigratingCompanyStylesInProgress: false };
  }),
  on(SharedGraphicalTakeoffActions.toggleAddImageNoProjectPopup, (state, action) => {
    return { ...state, showAddImageNoProjectPopup: action.showAddImageNoProjectPopup };
  }),
  on(SharedGraphicalTakeoffActions.changeCanvasMode, (state, action) => {
    return { ...state, canvasMode: action.mode };
  }),
  on(SharedGraphicalTakeoffActions.setLoadedDrawing, (state, action) => {
    return { ...state, loadedDrawing: action.drawing , mergeMode: false, splitMode: false  };
  }),
  on(SharedGraphicalTakeoffActions.setDpi, (state, action) => {
    return { ...state, dpi: action.dpi };
  }),
  on(SharedGraphicalTakeoffActions.setElevationValue, (state, action) => {
    return { ...state, elevationValue: action.elevationValue };
  }),
  on(SharedGraphicalTakeoffActions.setPendingCalibration, (state, action) => {
    return { ...state, setPendingCalibration: action.calibration };
  }),
  on(SharedGraphicalTakeoffActions.setMergeMode, (state, action) => {
    return { ...state, mergeMode: action.isMerged };
  }),
  on(SharedGraphicalTakeoffActions.setSplitMode, (state, action) => {
    return { ...state, splitMode: action.isSplit };
  })
);

export function sharedGraphicalTakeoffReducer(state: SharedGraphicalTakeoffState | undefined, action: Action) {
  return reducer(state, action);
}
