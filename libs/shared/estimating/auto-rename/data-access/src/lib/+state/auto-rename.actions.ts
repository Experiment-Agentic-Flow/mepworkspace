import { createAction, props } from '@ngrx/store';

import { PatternSearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingImage } from '@hcworkspace/shared/estimating/auto-rename/model';

export const autoRenameStarted = createAction(
  '[AutoRename] Auto Rename Started',
  props<{ activeDrawingImage: DrawingImage }>()
);

export const autoRenameCancelled = createAction('[AutoRename] Auto Rename Cancelled');

export const autoRenameContainerDestroyed = createAction('[AutoRename] Auto Rename Container Destroyed');

export const drawingNameSnapshotAreaSelected = createAction('[AutoRename] Drawing Name Snapshot Area Selected');

export const drawingNameSnapshotEditSelectionClicked = createAction(
  '[AutoRename] Drawing Name Snapshot Edit Selection Clicked'
);

export const drawingNameSnapshotCropSuccess = createAction(
  '[AutoRename] Drawing Name Snapshot Crop Success',
  props<{ imageUrl: string; coordinates: PatternSearchArea }>()
);

export const drawingNameSnapshotCropFailure = createAction('[AutoRename] Drawing Name Snapshot Crop Failure');

export const drawingsSelectionCancelClicked = createAction('[AutoRename] Drawings Selection Cancel Clicked');

export const drawingImagesSelected = createAction(
  '[AutoRename] Drawing Images Selected',
  props<{ selectedDrawingImages: DrawingImage[] }>()
);

export const sheetNumberSnapshotAreaSelected = createAction('[AutoRename] Sheet Number Snapshot Area Selected');

export const sheetNumberSnapshotEditSelectionClicked = createAction(
  '[AutoRename] Sheet Number Snapshot Edit Selection Clicked'
);

export const sheetNumberSnapshotCropSuccess = createAction(
  '[AutoRename] Sheet Number Snapshot Crop Success',
  props<{ imageUrl: string; coordinates: PatternSearchArea }>()
);

export const sheetNumberSnapshotCropFailure = createAction('[AutoRename] Sheet Number Snapshot Crop Failure');

export const snapshotSelectionSnackbarCancelClicked = createAction(
  '[AutoRename] Snapshot Selection Snackbar Cancel Clicked'
);

export const snapshotSelectionPanelContinueClicked = createAction(
  '[AutoRename] Snapshot selection panel continue clicked'
);

export const snapshotSelectionPanelCancelClicked = createAction('[AutoRename] Snapshot selection panel cancel clicked');

export const snapshotTaken = createAction('[AutoRename] Snapshot Taken', props<{ coordinates: PatternSearchArea }>());
