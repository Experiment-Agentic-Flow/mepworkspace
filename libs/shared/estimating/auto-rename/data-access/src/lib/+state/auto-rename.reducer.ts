import { createReducer, on, Action, ActionReducer, INIT } from '@ngrx/store';

import { PatternSearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingImage, SnapshotMode } from '@hcworkspace/shared/estimating/auto-rename/model';

import * as AutoRenameActions from './auto-rename.actions';

export const AUTO_RENAME_FEATURE_KEY = 'autoRename';

export interface AutoRenameState {
  activeSnapshotMode: SnapshotMode;
  activeDrawingImage: DrawingImage;
  drawingNameSnapshotCoordinates: PatternSearchArea;
  drawingNameSnapshotImageUrl: string;
  isDrawingsSelectionPopupOpen: boolean;
  isSnapshotSelectionPanelOpen: boolean;
  selectedDrawingImages: DrawingImage[];
  sheetNumberSnapshotCoordinates: PatternSearchArea;
  sheetNumberSnapshotImageUrl: string;
}

export interface AutoRenamePartialState {
  readonly [AUTO_RENAME_FEATURE_KEY]: AutoRenameState;
}

export const initialAutoRenameState: AutoRenameState = {
  activeSnapshotMode: undefined,
  activeDrawingImage: undefined,
  drawingNameSnapshotCoordinates: undefined,
  drawingNameSnapshotImageUrl: undefined,
  isDrawingsSelectionPopupOpen: false,
  isSnapshotSelectionPanelOpen: false,
  selectedDrawingImages: [],
  sheetNumberSnapshotCoordinates: undefined,
  sheetNumberSnapshotImageUrl: undefined,
};

const reducer = createReducer(
  initialAutoRenameState,
  on(AutoRenameActions.autoRenameStarted, (state, action) => ({
    ...state,
    isSnapshotSelectionPanelOpen: true,
    activeDrawingImage: action.activeDrawingImage,
    selectedDrawingImages: [action.activeDrawingImage],
  })),
  on(AutoRenameActions.drawingNameSnapshotAreaSelected, (state) => ({
    ...state,
    activeSnapshotMode: SnapshotMode.DrawingName,
  })),
  on(AutoRenameActions.drawingNameSnapshotEditSelectionClicked, (state) => ({
    ...state,
    activeSnapshotMode: SnapshotMode.DrawingName,
    drawingNameSnapshotImageUrl: undefined,
    drawingNameSnapshotCoordinates: undefined,
  })),
  on(AutoRenameActions.drawingNameSnapshotCropSuccess, (state, action) => ({
    ...state,
    drawingNameSnapshotImageUrl: action.imageUrl,
    drawingNameSnapshotCoordinates: action.coordinates,
    activeSnapshotMode: undefined,
  })),
  on(AutoRenameActions.drawingNameSnapshotCropFailure, AutoRenameActions.sheetNumberSnapshotCropFailure, (state) => ({
    ...state,
    activeSnapshotMode: undefined,
  })),
  on(AutoRenameActions.drawingsSelectionCancelClicked, (state) => ({
    ...state,
    isDrawingsSelectionPopupOpen: false,
    selectedDrawingImages: [state.activeDrawingImage],
  })),
  on(AutoRenameActions.drawingImagesSelected, (state, action) => ({
    ...state,
    selectedDrawingImages: action.selectedDrawingImages,
  })),
  on(AutoRenameActions.sheetNumberSnapshotAreaSelected, (state) => ({
    ...state,
    activeSnapshotMode: SnapshotMode.SheetNumber,
  })),
  on(AutoRenameActions.sheetNumberSnapshotEditSelectionClicked, (state) => ({
    ...state,
    activeSnapshotMode: SnapshotMode.SheetNumber,
    sheetNumberSnapshotImageUrl: undefined,
    sheetNumberSnapshotCoordinates: undefined,
  })),
  on(AutoRenameActions.sheetNumberSnapshotCropSuccess, (state, action) => ({
    ...state,
    sheetNumberSnapshotImageUrl: action.imageUrl,
    sheetNumberSnapshotCoordinates: action.coordinates,
    activeSnapshotMode: undefined,
  })),
  on(AutoRenameActions.snapshotSelectionSnackbarCancelClicked, (state) => ({
    ...state,
    activeSnapshotMode: undefined,
  })),
  on(AutoRenameActions.snapshotSelectionPanelContinueClicked, (state) => ({
    ...state,
    isDrawingsSelectionPopupOpen: true,
  }))
);

export function autoRenameReducer(state: AutoRenameState | undefined, action: Action) {
  return reducer(state, action);
}

const clearStateActionTypes = [
  AutoRenameActions.autoRenameContainerDestroyed.type,
  AutoRenameActions.autoRenameCancelled.type,
  AutoRenameActions.snapshotSelectionPanelCancelClicked.type,
] as string[];
export const clearFeatureState = <T>(reducer: ActionReducer<T, Action>) => {
  return (state: T, action: Action) => {
    if (clearStateActionTypes.includes(action?.type)) {
      return reducer(undefined, { type: INIT });
    }
    return reducer(state, action);
  };
};
