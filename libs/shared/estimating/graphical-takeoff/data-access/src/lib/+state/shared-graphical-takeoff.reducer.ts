import { UngroupedAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { ScaleType, UnitOfMeasure } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { TakeoffInProgress } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { CanvasTool, MODES, MultiPageRunInfo } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { Action, createReducer, on } from '@ngrx/store';
import { SharedGraphicalTakeoffActions } from './shared-graphical-takeoff.actions';

export const SHARED_GRAPHICAL_TAKEOFF_FEATURE_KEY = 'sharedGraphicalTakeoff';

export type PendingCalibration =
  | undefined
  | {
      drawingId: string;
      scale: PendingCalibrationScale;
    }
  | PendingWorkspaceCalibration;

export type PendingWorkspaceCalibration = {
  scale: PendingCalibrationScale;
  saveCallback: (detailScale?: any) => void;
  cancelCallback: () => void;
};

export type PendingCalibrationScale = {
  screenLength: number;
  screenUoM: UnitOfMeasure;
  drawingLength: number;
  drawingUoM: UnitOfMeasure;
  scaleType: ScaleType;
};

export interface SharedGraphicalTakeoffState {
  isMigratingCompanyStylesInProgress: boolean;
  showAddImageNoProjectPopup: boolean;
  canvasMode: MODES;
  canvasTool: CanvasTool;
  elevationValue: number;
  pendingCalibration: PendingCalibration;
  loadedDrawing: Drawing;
  dpi: number;
  takeoffEditingEnabled: boolean;
  polarMode: boolean;
  isInitializedCanvasManager: boolean;
  isCanvasViewportSet: boolean;
  isCrossHairEnabled: boolean;
  pointText: boolean;
  loadedAnnotations: UngroupedAnnotation[];
  areAnnotationsHidden: boolean;
  takeoffInProgress: TakeoffInProgress;
  multiPageRunInfo: MultiPageRunInfo;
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
  pendingCalibration: undefined,
  loadedDrawing: null,
  dpi: 96,
  takeoffEditingEnabled: true,
  polarMode: false,
  isInitializedCanvasManager: false,
  isCanvasViewportSet: false,
  isCrossHairEnabled: false,
  pointText: false,
  loadedAnnotations: [],
  areAnnotationsHidden: false,
  takeoffInProgress: null,
  multiPageRunInfo: null,
  mergeMode: false,
  splitMode: false,
};

const reducer = createReducer(
  initialSharedGraphicalTakeoffState,
  on(SharedGraphicalTakeoffActions.setCanvasTool, (state, action) => {
    return { ...state, canvasTool: action.canvasTool, mergeMode: false, splitMode: false };
  }),
  on(SharedGraphicalTakeoffActions.resetCanvasTool, (state) => {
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
    return { ...state, loadedDrawing: action.drawing, mergeMode: false, splitMode: false };
  }),
  on(SharedGraphicalTakeoffActions.setDpi, (state, action) => {
    return { ...state, dpi: action.dpi };
  }),
  on(SharedGraphicalTakeoffActions.enableTakeoffEditing, (state) => {
    return { ...state, takeoffEditingEnabled: true };
  }),
  on(SharedGraphicalTakeoffActions.disableTakeoffEditing, (state) => {
    return { ...state, takeoffEditingEnabled: false };
  }),
  on(SharedGraphicalTakeoffActions.setPolarMode, (state, action) => {
    return { ...state, polarMode: action.isActive };
  }),
  on(SharedGraphicalTakeoffActions.toggleIsInitializedCanvasManager, (state, action) => {
    return action.initialize
      ? { ...state, isInitializedCanvasManager: true }
      : {
          ...state,
          isInitializedCanvasManager: false,
          loadedAnnotations: [],
        };
  }),
  on(SharedGraphicalTakeoffActions.toggleIsCanvasViewportSet, (state, action) => {
    return { ...state, isCanvasViewportSet: action.isSet };
  }),
  on(SharedGraphicalTakeoffActions.toggleIsCrossHairEnabled, (state, action) => {
    return { ...state, isCrossHairEnabled: action.isEnabled };
  }),
  on(SharedGraphicalTakeoffActions.setElevationValue, (state, action) => {
    return { ...state, elevationValue: action.elevationValue };
  }),
  on(SharedGraphicalTakeoffActions.setPendingCalibration, (state, action) => {
    return { ...state, pendingCalibration: action.calibration };
  }),
  on(SharedGraphicalTakeoffActions.setPendingCalibrationScale, (state, action) => {
    if (!state.pendingCalibration) {
      return state;
    }

    const pendingCalibration = { ...state.pendingCalibration, scale: action.pendingCalibrationScale };
    return { ...state, pendingCalibration };
  }),
  on(SharedGraphicalTakeoffActions.setPointText, (state, action) => {
    return { ...state, pointText: action.isActive };
  }),
  on(SharedGraphicalTakeoffActions.annotationsLoaded, (state, action) => {
    return { ...state, loadedAnnotations: action.annotations };
  }),
  on(SharedGraphicalTakeoffActions.toggleAnnotations, (state) => {
    return { ...state, areAnnotationsHidden: !state.areAnnotationsHidden };
  }),
  on(SharedGraphicalTakeoffActions.setTakeoffInProgress, (state, action) => {
    return { ...state, takeoffInProgress: action.takeoffInProgress };
  }),
  on(SharedGraphicalTakeoffActions.clearTakeoffInProgress, (state, action) => {
    return { ...state, takeoffInProgress: null };
  }),
  on(SharedGraphicalTakeoffActions.setMultiPageRunInfo, (state, action) => {
    return { ...state, multiPageRunInfo: action.multiPageRunInfo };
  }),
  on(SharedGraphicalTakeoffActions.clearMultiPageRunInfo, (state, action) => {
    return { ...state, multiPageRunInfo: null };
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
