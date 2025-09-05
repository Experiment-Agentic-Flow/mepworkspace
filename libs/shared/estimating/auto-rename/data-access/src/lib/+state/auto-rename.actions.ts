import { createAction, props } from '@ngrx/store';

import { PatternSearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import {
  AutoRenameResult,
  DrawingImage,
  DrawingRename,
  ExtractedImageText,
  ImageTextExtractionResponse,
} from '@hcworkspace/shared/estimating/auto-rename/model';

export const autoRenameStarted = createAction(
  '[AutoRename] Auto Rename Started',
  props<{ activeDrawingImage: DrawingImage }>()
);

export const autoRenameCancelled = createAction('[AutoRename] Auto Rename Cancelled');

export const autoRenameContainerDestroyed = createAction('[AutoRename] Auto Rename Container Destroyed');

export const drawingImagesSelected = createAction(
  '[AutoRename] Drawing Images Selected',
  props<{ selectedDrawingImages: DrawingImage[] }>()
);

export const drawingNameSnapshotAreaSelected = createAction('[AutoRename] Drawing Name Snapshot Area Selected');

export const drawingNameSnapshotEditSelectionClicked = createAction(
  '[AutoRename] Drawing Name Snapshot Edit Selection Clicked'
);

export const drawingNameSnapshotCropSuccess = createAction(
  '[AutoRename] Drawing Name Snapshot Crop Success',
  props<{ imageUrl: string; coordinates: PatternSearchArea }>()
);

export const drawingNameSnapshotCropFailure = createAction('[AutoRename] Drawing Name Snapshot Crop Failure');

export const drawingsRenameReviewCancelled = createAction('[AutoRename] Drawings Rename Review Cancelled');

export const drawingsRenameReviewContinueClicked = createAction('[AutoRename] Drawings Rename Review Continue Clicked');

export const drawingsSelectionCancelClicked = createAction('[AutoRename] Drawings Selection Cancel Clicked');

export const drawingsSelectionContinueClicked = createAction('[AutoRename] Drawings Selection Continue Clicked');

export const drawingsSelectionContinueFinished = createAction('[AutoRename] Drawings Selection Continue Finished');

export const imageTextExtractionStarted = createAction('[AutoRename] Image Text Extraction Started');

export const imageTextExtraction = createAction(
  '[AutoRename] Image Text Extraction',
  props<{ drawings: DrawingImage[]; totalBatches: number }>()
);

export const imageTextExtractionFinished = createAction(
  '[AutoRename] Image Text Extraction Finished',
  props<{ autoRenameResult: Array<AutoRenameResult> }>()
);

export const imageTextExtractionCancelled = createAction('[AutoRename] Image Text Extraction Cancelled');

export const imageTextExtractionSuccess = createAction(
  '[AutoRename] Image Text Extraction Success',
  props<{ imageTextExtractionResult: Array<ExtractedImageText> }>()
);

export const imageTextExtractionFailure = createAction('[AutoRename] Image Text Extraction Failure');

export const renameDrawingsCancelled = createAction('[AutoRename] Rename Drawings Cancelled');

export const renameDrawingsSelected = createAction(
  '[AutoRename] Rename Drawings Selected',
  props<{ selectedRenameDrawings: Array<DrawingRename> }>()
);

export const renameDrawingsSuccess = createAction('[AutoRename] Rename Drawings Success');

export const renameDrawingsFailure = createAction('[AutoRename] Rename Drawings Failure');

export const drawingNameAndNumberOverwritten = createAction(
  '[AutoRename] Drawing Name And Number Overwritten',
  props<{ drawing: DrawingRename; newDrawingName: string; newNumberText: string }>()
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

export const snapshotSelectionPanelClosed = createAction('[AutoRename] Snapshot Selection Panel Closed');

export const snapshotTaken = createAction('[AutoRename] Snapshot Taken', props<{ coordinates: PatternSearchArea }>());

export const verifyImageTextExtractionStatus = createAction(
  '[AutoRename] Verify Image Text Extraction Status',
  props<{ response: ImageTextExtractionResponse }>()
);
