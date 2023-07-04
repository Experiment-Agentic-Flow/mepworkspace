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

export const getIsDrawingsSelectionPopupOpen = createSelector(
  getAutoRenameState,
  (state: AutoRenameState) => state.isDrawingsSelectionPopupOpen
);

export const getIsDrawingNameSnapshotAreaSelected = createSelector(
  getAutoRenameState,
  (state: AutoRenameState) => state.activeSnapshotMode === SnapshotMode.DrawingName
);

export const getIsSnapshotSelectionPanelOpen = createSelector(
  getAutoRenameState,
  (state: AutoRenameState) => state.isSnapshotSelectionPanelOpen
);

export const getDrawingNameSnapshotImageUrl = createSelector(
  getAutoRenameState,
  (state: AutoRenameState) => state.drawingNameSnapshotImageUrl
);

export const getSelectedDrawingImages = createSelector(
  getAutoRenameState,
  (state: AutoRenameState) => state.selectedDrawingImages
);
