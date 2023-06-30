import { createReducer, on, Action } from '@ngrx/store';

import { PatternSearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import * as AutoRenameActions from './auto-rename.actions';
import { SnapshotMode } from '../models/snapshot-mode.enum';

export const AUTO_RENAME_FEATURE_KEY = 'autoRename';

export interface AutoRenameState {
  activeSnapshotMode: SnapshotMode;
  drawingImageUrl: string;
  drawingNameSnapshotCoordinates: PatternSearchArea;
  drawingNameSnapshotImageUrl: string;
  isDrawingsSelectionPopupOpen: boolean;
  isSnapshotSelectionPanelOpen: boolean;
}

export interface AutoRenamePartialState {
  readonly [AUTO_RENAME_FEATURE_KEY]: AutoRenameState;
}

export const initialAutoRenameState: AutoRenameState = {
  activeSnapshotMode: undefined,
  drawingImageUrl: undefined,
  drawingNameSnapshotCoordinates: undefined,
  drawingNameSnapshotImageUrl: undefined,
  isDrawingsSelectionPopupOpen: false,
  isSnapshotSelectionPanelOpen: false,
};

const reducer = createReducer(
  initialAutoRenameState,
  on(AutoRenameActions.autoRenameStarted, (state, action) => ({
    ...state,
    isSnapshotSelectionPanelOpen: true,
    drawingImageUrl: action.drawingImageUrl,
  })),
  on(AutoRenameActions.drawingNameSnapshotAreaSelected, (state) => ({
    ...state,
    activeSnapshotMode: SnapshotMode.DrawingName,
  })),
  on(AutoRenameActions.drawingNameSnapshotEditSelectionClicked, (state) => ({
    ...state,
    activeSnapshotMode: SnapshotMode.DrawingName,
    drawingNameSnapshotImageUrl: undefined,
    drawingNameSnapshotCoordinates: undefined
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
  })),
  on(AutoRenameActions.snapshotSelectionCancelled, (state) => ({
    ...state,
    activeSnapshotMode: undefined,
  })),
  on(AutoRenameActions.snapshotSelectionPanelContinueClicked, (state) => ({
    ...state,
    isDrawingsSelectionPopupOpen: true
  })),
  on(AutoRenameActions.snapshotSelectionPanelCancelClicked, () => ({
    ...initialAutoRenameState,
  }))
);

export function autoRenameReducer(state: AutoRenameState | undefined, action: Action) {
  return reducer(state, action);
}
