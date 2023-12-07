import { createFeatureSelector, createSelector } from '@ngrx/store';

import { SnapshotMode } from '@hcworkspace/shared/estimating/auto-rename/model';

import { AUTO_RENAME_FEATURE_KEY, AutoRenameState } from './auto-rename.reducer';

export const getAutoRenameState = createFeatureSelector<AutoRenameState>(AUTO_RENAME_FEATURE_KEY);

export const getActiveSnapshotMode = createSelector(
  getAutoRenameState,
  (state: AutoRenameState) => state.activeSnapshotMode
);

export const getActiveDrawingImage = createSelector(
  getAutoRenameState,
  (state: AutoRenameState) => state.activeDrawingImage
);

export const getDrawingNameSnapshotImageUrl = createSelector(
  getAutoRenameState,
  (state: AutoRenameState) => state.drawingNameSnapshotImageUrl
);

export const getDrawingNameSnapshotCoordinates = createSelector(
  getAutoRenameState,
  (state: AutoRenameState) => state.drawingNameSnapshotCoordinates
);

export const getIsDrawingsSelectionPopupOpen = createSelector(
  getAutoRenameState,
  (state: AutoRenameState) => state.isDrawingsSelectionPopupOpen
);

export const getIsDrawingNameSnapshotAreaSelected = createSelector(
  getAutoRenameState,
  (state: AutoRenameState) => state.activeSnapshotMode === SnapshotMode.DrawingName
);

export const getIsDrawingsRenameReviewPopupOpen = createSelector(
  getAutoRenameState,
  (state: AutoRenameState) => state.isDrawingsRenameReviewPopupOpen
);

export const getIsImageTextExtractionInProgress = createSelector(
  getAutoRenameState,
  (state: AutoRenameState) => state.isImageTextExtractionInProgress
);

export const getIsRenameDrawingsInProgress = createSelector(
  getAutoRenameState,
  (state: AutoRenameState) => state.isRenameDrawingsInProgress
);

export const getIsSheetNumberSnapshotAreaSelected = createSelector(
  getAutoRenameState,
  (state: AutoRenameState) => state.activeSnapshotMode === SnapshotMode.SheetNumber
);

export const getIsSnapshotSelectionPanelOpen = createSelector(
  getAutoRenameState,
  (state: AutoRenameState) => state.isSnapshotSelectionPanelOpen
);

export const getRenameDrawings = createSelector(
  getAutoRenameState,
  (state: AutoRenameState) => state.renameDrawings
);

export const getSelectedDrawingImages = createSelector(
  getAutoRenameState,
  (state: AutoRenameState) => state.selectedDrawingImages
);

export const getSelectedRenameDrawings = createSelector(
  getAutoRenameState,
  (state: AutoRenameState) => state.selectedRenameDrawings
);

export const getExtractedDrawings = createSelector(
  getAutoRenameState,
  (state: AutoRenameState) => state.extractedDrawings
);

export const getProgressIndicator = createSelector(
  getAutoRenameState,
  (state: AutoRenameState) => state.batchProgressIndicator
);

export const getSheetNumberSnapshotImageUrl = createSelector(
  getAutoRenameState,
  (state: AutoRenameState) => state.sheetNumberSnapshotImageUrl
);

export const getSheetNumberSnapshotCoordinates = createSelector(
  getAutoRenameState,
  (state: AutoRenameState) => state.sheetNumberSnapshotCoordinates
);
