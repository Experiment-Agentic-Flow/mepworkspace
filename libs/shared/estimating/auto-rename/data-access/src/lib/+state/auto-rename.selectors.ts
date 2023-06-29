import { createFeatureSelector, createSelector } from '@ngrx/store';
import { AUTO_RENAME_FEATURE_KEY, AutoRenameState } from './auto-rename.reducer';
import { SnapshotMode } from '../models/snapshot-mode.enum';

export const getAutoRenameState = createFeatureSelector<AutoRenameState>(AUTO_RENAME_FEATURE_KEY);

export const getActiveSnapshotMode = createSelector(
  getAutoRenameState,
  (state: AutoRenameState) => state.activeSnapshotMode
)

export const getDrawingImageUrl = createSelector(
  getAutoRenameState,
  (state: AutoRenameState) => state.drawingImageUrl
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
