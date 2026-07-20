import { createReducer, on, Action, ActionReducer, INIT } from '@ngrx/store';

import { PatternSearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import {
  DrawingImage,
  DrawingRename,
  ExtractedImageText,
  SnapshotMode,
} from '@hcworkspace/shared/estimating/auto-rename/model';

import * as AutoRenameActions from './auto-rename.actions';

export const AUTO_RENAME_FEATURE_KEY = 'autoRename';

export interface AutoRenameState {
  activeSnapshotMode: SnapshotMode;
  activeDrawingImage: DrawingImage;
  drawingNameSnapshotCoordinates: PatternSearchArea;
  drawingNameSnapshotImageUrl: string;
  isDrawingsRenameReviewPopupOpen: boolean;
  isDrawingsSelectionPopupOpen: boolean;
  isImageTextExtractionInProgress: boolean;
  isRenameDrawingsInProgress: boolean;
  isSnapshotSelectionPanelOpen: boolean;
  renameDrawings: Array<DrawingRename>;
  selectedDrawingImages: Array<DrawingImage>;
  selectedRenameDrawings: Array<DrawingRename>;
  sheetNumberSnapshotCoordinates: PatternSearchArea;
  sheetNumberSnapshotImageUrl: string;
  extractedDrawings: Array<ExtractedImageText>;
  batchProgressIndicator: number;
  totalBatches: number;
  completedBatches: number;
}

export interface AutoRenamePartialState {
  readonly [AUTO_RENAME_FEATURE_KEY]: AutoRenameState;
}

export const initialAutoRenameState: AutoRenameState = {
  activeSnapshotMode: undefined,
  activeDrawingImage: undefined,
  drawingNameSnapshotCoordinates: undefined,
  drawingNameSnapshotImageUrl: undefined,
  isDrawingsRenameReviewPopupOpen: false,
  isDrawingsSelectionPopupOpen: false,
  isImageTextExtractionInProgress: false,
  isRenameDrawingsInProgress: false,
  isSnapshotSelectionPanelOpen: false,
  renameDrawings: [],
  selectedDrawingImages: [],
  selectedRenameDrawings: [],
  sheetNumberSnapshotCoordinates: undefined,
  sheetNumberSnapshotImageUrl: undefined,
  extractedDrawings: [],
  batchProgressIndicator: 0,
  totalBatches: 0,
  completedBatches: 0,
};

const reducer = createReducer(
  initialAutoRenameState,
  on(AutoRenameActions.autoRenameStarted, (state, action) => ({
    ...state,
    activeDrawingImage: action.activeDrawingImage,
    activeSnapshotMode: SnapshotMode.DrawingName,
    isSnapshotSelectionPanelOpen: true,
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
  on(AutoRenameActions.drawingsRenameReviewCancelled, (state) => ({
    ...state,
    isDrawingsRenameReviewPopupOpen: false,
    isRenameDrawingsInProgress: false,
  })),
  on(AutoRenameActions.drawingsRenameReviewContinueClicked, (state) => ({
    ...state,
    isRenameDrawingsInProgress: true,
  })),
  on(AutoRenameActions.drawingsSelectionCancelClicked, (state) => ({
    ...state,
    isDrawingsSelectionPopupOpen: false,
    isImageTextExtractionInProgress: false,
  })),
  on(AutoRenameActions.drawingImagesSelected, (state, action) => ({
    ...state,
    selectedDrawingImages: action.selectedDrawingImages,
  })),
  on(AutoRenameActions.imageTextExtractionStarted, (state) => ({
    ...state,
    isImageTextExtractionInProgress: true,
    renameDrawings: [],
    extractedDrawings: [],
    selectedRenameDrawings: [],
    batchProgressIndicator: 0,
    completedBatches: 0,
    isDrawingsSelectionPopupOpen: false,
    isDrawingsRenameReviewPopupOpen: true,
  })),
  on(AutoRenameActions.imageTextExtraction, (state, action) => ({
    ...state,
    totalBatches: action.totalBatches,
  })),
  on(AutoRenameActions.imageTextExtractionSuccess, (state, action) => {
    const completedBatches = state.completedBatches + 1;
    const batchProgress = Math.round((completedBatches / state.totalBatches) * 100);

    return {
      ...state,
      batchProgressIndicator: batchProgress,
      completedBatches: completedBatches,
      extractedDrawings: [...state.extractedDrawings, ...action.imageTextExtractionResult],
    };
  }),
  on(AutoRenameActions.imageTextExtractionFailure, (state) => {
    const completedBatches = state.completedBatches + 1;
    const batchProgress = Math.round((completedBatches / state.totalBatches) * 100);

    return {
      ...state,
      batchProgressIndicator: batchProgress,
      completedBatches: completedBatches,
    };
  }),
  on(AutoRenameActions.imageTextExtractionFinished, (state, action) => {
    const renameDrawings = action.autoRenameResult
      .map((autoRenameResult) => {
        const drawingImage = state.selectedDrawingImages.find(
          (selectedDrawingImage) => selectedDrawingImage.imageUrl === autoRenameResult.imageUrl
        );

        return {
          extractedDrawingName: autoRenameResult.name,
          extractedNumberText: autoRenameResult.sheetNumber,
          id: drawingImage.id,
          originalDrawingName: drawingImage.name,
          originalNumberText: drawingImage?.numberText,
        } as DrawingRename;
      })
      .sort((d1, d2) => {
        const originalDrawingName1 = d1.originalDrawingName.toLocaleLowerCase();
        const originalDrawingName2 = d2.originalDrawingName.toLocaleLowerCase();
        if (originalDrawingName1 < originalDrawingName2) return -1;
        if (originalDrawingName1 > originalDrawingName2) return 1;
        return 0;
      });
    return {
      ...state,
      isImageTextExtractionInProgress: false,
      renameDrawings: [...state.renameDrawings, ...renameDrawings],
      selectedRenameDrawings: [
        ...state.selectedRenameDrawings,
        ...renameDrawings.filter((renameDrawing) => !!renameDrawing.extractedDrawingName),
      ],
    };
  }),
  on(AutoRenameActions.renameDrawingsFailure, (state, action) => ({
    ...state,
    isRenameDrawingsInProgress: false,
  })),
  on(AutoRenameActions.drawingNameAndNumberOverwritten, (state, action) => {
    const renameDrawings = state.renameDrawings.map((renameDrawing) => {
      if (renameDrawing.id === action.drawing.id) {
        return {
          ...renameDrawing,
          extractedDrawingName: action.newDrawingName,
          extractedNumberText: action.newNumberText,
        };
      }
      return renameDrawing;
    });
    const selectedRenameDrawings = state.selectedRenameDrawings.map((selectedRenameDrawing) => {
      if (selectedRenameDrawing.id === action.drawing.id) {
        return {
          ...selectedRenameDrawing,
          extractedDrawingName: action.newDrawingName,
          extractedNumberText: action.newNumberText,
        };
      }
      return selectedRenameDrawing;
    });
    return {
      ...state,
      renameDrawings,
      selectedRenameDrawings,
    };
  }),
  on(AutoRenameActions.renameDrawingsSelected, (state, action) => ({
    ...state,
    selectedRenameDrawings: action.selectedRenameDrawings,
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
    selectedDrawingImages: [state.activeDrawingImage],
  }))
);

export function autoRenameReducer(state: AutoRenameState | undefined, action: Action) {
  return reducer(state, action);
}

const clearStateActionTypes = [
  AutoRenameActions.autoRenameContainerDestroyed.type,
  AutoRenameActions.autoRenameCancelled.type,
  AutoRenameActions.renameDrawingsSuccess.type,
  AutoRenameActions.snapshotSelectionPanelCancelClicked.type,
  AutoRenameActions.snapshotSelectionPanelClosed.type,
] as string[];
export const clearFeatureState = <T>(reducer: ActionReducer<T, Action>) => {
  return (state: T, action: Action) => {
    if (clearStateActionTypes.includes(action?.type)) {
      return reducer(undefined, { type: INIT });
    }
    return reducer(state, action);
  };
};
