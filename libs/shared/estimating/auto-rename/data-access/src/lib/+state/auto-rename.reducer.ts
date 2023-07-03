import { createReducer, on, Action } from '@ngrx/store';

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
  on(AutoRenameActions.drawingNameSnapshotCropFailure, (state) => ({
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
  on(AutoRenameActions.snapshotSelectionCancelled, (state) => ({
    ...state,
    activeSnapshotMode: undefined,
  })),
  on(AutoRenameActions.snapshotSelectionPanelContinueClicked, (state) => ({
    ...state,
    isDrawingsSelectionPopupOpen: true,
  })),
  on(AutoRenameActions.snapshotSelectionPanelCancelClicked, () => ({
    ...initialAutoRenameState,
  }))
);

export function autoRenameReducer(state: AutoRenameState | undefined, action: Action) {
  return reducer(state, action);
}
