import { Action } from '@ngrx/store';
import { cloneDeep } from 'lodash';

import {
  AutoRenameResult,
  DrawingImage,
  DrawingRename,
  ExtractedImageText,
  SnapshotMode,
} from '@hcworkspace/shared/estimating/auto-rename/model';
import { PatternSearchArea } from '@hcworkspace/shared/estimating/autocount/model';

import * as AutoRenameActions from './auto-rename.actions';
import { autoRenameReducer, AutoRenameState, clearFeatureState, initialAutoRenameState } from './auto-rename.reducer';

describe('AutoRename Reducer', () => {
  let state: AutoRenameState;

  beforeEach(() => {
    state = cloneDeep(initialAutoRenameState);
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action: Action = { type: 'unknown' };

      const result = autoRenameReducer(state, action);

      expect(result).toBe(state);
    });
  });

  describe('autoRenameStarted', () => {
    it('should set active drawing image when auto rename started', () => {
      const result = autoRenameReducer(
        { ...state },
        AutoRenameActions.autoRenameStarted({ activeDrawingImage: {} as DrawingImage })
      );

      expect(result.activeDrawingImage).toEqual({} as DrawingImage);
    });

    it('should set drawing image as snapshot mode when auto rename started', () => {
      const result = autoRenameReducer(
        { ...state },
        AutoRenameActions.autoRenameStarted({ activeDrawingImage: {} as DrawingImage })
      );

      expect(result.activeSnapshotMode).toEqual(SnapshotMode.DrawingName);
    });

    it('should open the auto rename selection panel', () => {
      const result = autoRenameReducer(
        { ...state },
        AutoRenameActions.autoRenameStarted({ activeDrawingImage: {} as DrawingImage })
      );

      expect(result.isSnapshotSelectionPanelOpen).toBeTruthy();
    });
  });

  describe('drawingNameSnapshotAreaSelected', () => {
    it('should set drawing name as active snapshot mode', () => {
      const result = autoRenameReducer({ ...state }, AutoRenameActions.drawingNameSnapshotAreaSelected());

      expect(result.activeSnapshotMode).toEqual(SnapshotMode.DrawingName);
    });
  });

  describe('drawingNameSnapshotEditSelectionClicked', () => {
    it('should set drawing name as active snapshot mode', () => {
      const result = autoRenameReducer({ ...state }, AutoRenameActions.drawingNameSnapshotEditSelectionClicked());

      expect(result.activeSnapshotMode).toEqual(SnapshotMode.DrawingName);
    });

    it('should reset drawing name snapshot image when drawing name snapshot edit selection is clicked', () => {
      const result = autoRenameReducer(
        { ...state, drawingNameSnapshotImageUrl: 'drawing-name-snapshot-image-url' },
        AutoRenameActions.drawingNameSnapshotEditSelectionClicked()
      );

      expect(result.drawingNameSnapshotImageUrl).toBeUndefined;
    });

    it('should reset drawing name snapshot coordinates when drawing name snapshot edit selection is clicked', () => {
      const result = autoRenameReducer(
        { ...state, drawingNameSnapshotCoordinates: {} as PatternSearchArea },
        AutoRenameActions.drawingNameSnapshotEditSelectionClicked()
      );

      expect(result.drawingNameSnapshotCoordinates).toBeUndefined;
    });
  });

  describe('drawingNameSnapshotCropSuccess', () => {
    it('should set drawing name snapshot image url when drawing name snapshot crop success', () => {
      const result = autoRenameReducer(
        { ...state },
        AutoRenameActions.drawingNameSnapshotCropSuccess({ coordinates: {} as PatternSearchArea, imageUrl: 'url' })
      );

      expect(result.drawingNameSnapshotImageUrl).toEqual('url');
    });

    it('should set drawing name snapshot coordinates when drawing name snapshot crop success', () => {
      const result = autoRenameReducer(
        { ...state },
        AutoRenameActions.drawingNameSnapshotCropSuccess({ coordinates: {} as PatternSearchArea, imageUrl: 'url' })
      );

      expect(result.drawingNameSnapshotCoordinates).toEqual({} as PatternSearchArea);
    });

    it('should set undefined as active snapshot mode when drawing name snapshot crop success', () => {
      const result = autoRenameReducer(
        { ...state, activeSnapshotMode: SnapshotMode.DrawingName },
        AutoRenameActions.drawingNameSnapshotCropSuccess({ coordinates: {} as PatternSearchArea, imageUrl: 'url' })
      );

      expect(result.activeSnapshotMode).toBeUndefined();
    });
  });

  describe('drawingNameSnapshotCropFailure', () => {
    it('should set undefined as active snapshot mode when drawing name snapshot crop failure', () => {
      const result = autoRenameReducer(
        { ...state, activeSnapshotMode: SnapshotMode.DrawingName },
        AutoRenameActions.drawingNameSnapshotCropFailure()
      );

      expect(result.activeSnapshotMode).toBeUndefined();
    });
  });

  describe('drawingsRenameReviewCancelled', () => {
    it('should close drawings rename review popup when drawings rename review cancelled', () => {
      const result = autoRenameReducer(
        { ...state, isDrawingsRenameReviewPopupOpen: true },
        AutoRenameActions.drawingsRenameReviewCancelled()
      );

      expect(result.isDrawingsRenameReviewPopupOpen).toBeFalsy();
    });

    it('should cancel rename drawings in progress when rename review cancelled', () => {
      const result = autoRenameReducer(
        { ...state, isRenameDrawingsInProgress: true },
        AutoRenameActions.drawingsRenameReviewCancelled()
      );

      expect(result.isRenameDrawingsInProgress).toBeFalsy();
    });
  });

  describe('drawingsRenameReviewContinueClicked', () => {
    it('should start rename drawings when rename review continue clicked', () => {
      const result = autoRenameReducer(
        { ...state, isRenameDrawingsInProgress: false },
        AutoRenameActions.drawingsRenameReviewContinueClicked()
      );

      expect(result.isRenameDrawingsInProgress).toBeTruthy();
    });
  });

  describe('drawingsSelectionCancelClicked', () => {
    it('should close drawings selection panel when drawings selection cancel clicked', () => {
      const result = autoRenameReducer(
        { ...state, isDrawingsSelectionPopupOpen: true },
        AutoRenameActions.drawingsSelectionCancelClicked()
      );

      expect(result.isDrawingsSelectionPopupOpen).toBeFalsy();
    });

    it('should hide image text extraction busy spinner when drawings selection cancel clicked', () => {
      const result = autoRenameReducer(
        { ...state, isImageTextExtractionInProgress: true },
        AutoRenameActions.drawingsSelectionCancelClicked()
      );

      expect(result.isImageTextExtractionInProgress).toBeFalsy();
    });
  });

  describe('drawingImagesSelected', () => {
    it('should set selected drawing images', () => {
      const result = autoRenameReducer(
        { ...state, selectedDrawingImages: [] as DrawingImage[] },
        AutoRenameActions.drawingImagesSelected({ selectedDrawingImages: [{} as DrawingImage] })
      );

      expect(result.selectedDrawingImages).toEqual([{} as DrawingImage]);
    });
  });

  describe('imageTextExtractionStarted', () => {
    it('should reset previous results', () => {
      const result = autoRenameReducer({ ...state }, AutoRenameActions.imageTextExtractionStarted());

      expect(result.isImageTextExtractionInProgress).toBeTruthy();
      expect(result.renameDrawings).toEqual([]);
      expect(result.extractedDrawings).toEqual([]);
      expect(result.selectedRenameDrawings).toEqual([]);
      expect(result.batchProgressIndicator).toEqual(0);
      expect(result.completedBatches).toEqual(0);
      expect(result.isDrawingsSelectionPopupOpen).toBeFalsy();
      expect(result.isDrawingsRenameReviewPopupOpen).toBeTruthy();
    });
  });

  describe('imageTextExtraction', () => {
    it('should set total batches', () => {
      const result = autoRenameReducer(
        { ...state },
        AutoRenameActions.imageTextExtraction({ drawings: [{} as DrawingImage], totalBatches: 4 })
      );

      expect(result.totalBatches).toEqual(4);
    });
  });

  describe('imageTextExtractionSuccess', () => {
    let clonedState;
    let imageTextExtractionResult: ExtractedImageText[];
    beforeEach(() => {
      clonedState = {
        ...state,
        selectedDrawingImages: [
          { id: 'id-2', imageUrl: 'image-url-2', name: 'name-2' },
          { id: 'id-3', imageUrl: 'image-url-3', name: 'name-3' },
          { id: 'id-1', imageUrl: 'image-url-1', name: 'name-1' },
          { id: 'id-4', imageUrl: 'image-url-4', name: 'name-1' },
        ],
      };
      imageTextExtractionResult = [
        { imageUrl: 'image-url-2', extractedTexts: [''] },
        { imageUrl: 'image-url-3', extractedTexts: ['test 1'] },
        { imageUrl: 'image-url-1', extractedTexts: ['test 2'] },
        { imageUrl: 'image-url-4', extractedTexts: ['test 3'] },
      ];
    });

    it('should update the batchProgressIndicator and completed batches', () => {
      const result = autoRenameReducer(
        { ...clonedState, totalBatches: 1 },
        AutoRenameActions.imageTextExtractionSuccess({ imageTextExtractionResult })
      );

      expect(result.batchProgressIndicator).toEqual(100);
      expect(result.completedBatches).toEqual(1);
    });

    it('should get extracted drawing(s)', () => {
      const result = autoRenameReducer(
        { ...clonedState },
        AutoRenameActions.imageTextExtractionSuccess({ imageTextExtractionResult })
      );

      expect(result.extractedDrawings).toEqual([
        { imageUrl: 'image-url-2', extractedTexts: [''] },
        { imageUrl: 'image-url-3', extractedTexts: ['test 1'] },
        { imageUrl: 'image-url-1', extractedTexts: ['test 2'] },
        { imageUrl: 'image-url-4', extractedTexts: ['test 3'] },
      ]);
    });
  });

  describe('ImageTextExtractionFailure', () => {
    it('should update the batchProgressIndicator and completed batches', () => {
      const result = autoRenameReducer({ ...state, totalBatches: 1 }, AutoRenameActions.imageTextExtractionFailure());

      expect(result.batchProgressIndicator).toEqual(100);
      expect(result.completedBatches).toEqual(1);
    });
  });

  describe('ImageTextExtractionFinished', () => {
    let clonedState;
    let autoRenameResult: AutoRenameResult[];
    beforeEach(() => {
      clonedState = {
        ...state,
        selectedDrawingImages: [
          { id: 'id-2', imageUrl: 'image-url-2', name: 'name-2', numberText: undefined },
          { id: 'id-3', imageUrl: 'image-url-3', name: 'name-3', numberText: 'num-3' },
          { id: 'id-1', imageUrl: 'image-url-1', name: 'name-1', numberText: 'num-1' },
          { id: 'id-4', imageUrl: 'image-url-4', name: 'name-1', numberText: undefined },
        ],
      };
      autoRenameResult = [
        { imageUrl: 'image-url-2', name: '', sheetNumber: '' },
        { imageUrl: 'image-url-3', name: 'drawing-name-3', sheetNumber: 'sheet-number-3' },
        { imageUrl: 'image-url-1', name: 'drawing-name-1', sheetNumber: 'sheet-number-1' },
        { imageUrl: 'image-url-4', name: 'drawing-name-1', sheetNumber: 'sheet-number-1' },
      ];
    });
    it('should stop image text extraction process', () => {
      const result = autoRenameReducer(
        { ...clonedState, isImageTextExtractionInProgress: true },
        AutoRenameActions.imageTextExtractionFinished({ autoRenameResult })
      );

      expect(result.isImageTextExtractionInProgress).toBeFalsy();
    });

    it('should assign rename drawings when image text extraction is succeed', () => {
      const result = autoRenameReducer(
        clonedState,
        AutoRenameActions.imageTextExtractionFinished({ autoRenameResult })
      );

      expect(result.renameDrawings).toEqual([
        {
          id: 'id-1',
          originalDrawingName: 'name-1',
          originalNumberText: 'num-1',
          extractedDrawingName: 'drawing-name-1',
          extractedNumberText: 'sheet-number-1',
        },
        {
          id: 'id-4',
          originalDrawingName: 'name-1',
          originalNumberText: undefined,
          extractedDrawingName: 'drawing-name-1',
          extractedNumberText: 'sheet-number-1',
        },
        {
          id: 'id-2',
          originalDrawingName: 'name-2',
          originalNumberText: undefined,
          extractedDrawingName: '',
          extractedNumberText: '',
        },
        {
          id: 'id-3',
          originalDrawingName: 'name-3',
          originalNumberText: 'num-3',
          extractedDrawingName: 'drawing-name-3',
          extractedNumberText: 'sheet-number-3',
        },
      ]);
    });

    it('should show valid extracted drawing(s) as selected', () => {
      const result = autoRenameReducer(
        clonedState,
        AutoRenameActions.imageTextExtractionFinished({ autoRenameResult })
      );

      expect(result.selectedRenameDrawings).toEqual([
        {
          id: 'id-1',
          originalDrawingName: 'name-1',
          originalNumberText: 'num-1',
          extractedDrawingName: 'drawing-name-1',
          extractedNumberText: 'sheet-number-1',
        },
        {
          id: 'id-4',
          originalDrawingName: 'name-1',
          originalNumberText: undefined,
          extractedDrawingName: 'drawing-name-1',
          extractedNumberText: 'sheet-number-1',
        },
        {
          id: 'id-3',
          originalDrawingName: 'name-3',
          originalNumberText: 'num-3',
          extractedDrawingName: 'drawing-name-3',
          extractedNumberText: 'sheet-number-3',
        },
      ]);
    });
  });

  describe('drawingNameAndNumberOverwritten', () => {
    it('should update rename drawings when drawing name and number are overwritten', () => {
      const result = autoRenameReducer(
        {
          ...state,
          renameDrawings: [
            {
              id: 'id-1',
              originalDrawingName: 'original-drawing-name-1',
              extractedDrawingName: 'extracted-drawing-name-1',
              extractedNumberText: 'old-number-1',
            },
            {
              id: 'id-2',
              originalDrawingName: 'original-drawing-name-2',
              extractedDrawingName: 'extracted-drawing-name-2',
              extractedNumberText: 'old-number-2',
            },
          ],
          selectedRenameDrawings: [
            {
              id: 'id-1',
              originalDrawingName: 'original-drawing-name-1',
              extractedDrawingName: 'extracted-drawing-name-1',
              extractedNumberText: 'old-number-1',
            },
            {
              id: 'id-2',
              originalDrawingName: 'original-drawing-name-2',
              extractedDrawingName: 'extracted-drawing-name-2',
              extractedNumberText: 'old-number-2',
            },
          ],
        },
        AutoRenameActions.drawingNameAndNumberOverwritten({
          drawing: { id: 'id-1' } as DrawingRename,
          newDrawingName: 'name',
          newNumberText: 'number',
        })
      );

      expect(result.renameDrawings).toEqual([
        {
          id: 'id-1',
          originalDrawingName: 'original-drawing-name-1',
          extractedDrawingName: 'name',
          extractedNumberText: 'number',
        },
        {
          id: 'id-2',
          originalDrawingName: 'original-drawing-name-2',
          extractedDrawingName: 'extracted-drawing-name-2',
          extractedNumberText: 'old-number-2',
        },
      ]);
    });

    it('should update selected rename drawings when drawing name and number are overwritten', () => {
      const result = autoRenameReducer(
        {
          ...state,
          renameDrawings: [
            {
              id: 'id-1',
              originalDrawingName: 'original-drawing-name-1',
              extractedDrawingName: 'extracted-drawing-name-1',
              extractedNumberText: 'old-number-1',
            },
            {
              id: 'id-2',
              originalDrawingName: 'original-drawing-name-2',
              extractedDrawingName: 'extracted-drawing-name-2',
              extractedNumberText: 'old-number-2',
            },
          ],
          selectedRenameDrawings: [
            {
              id: 'id-1',
              originalDrawingName: 'original-drawing-name-1',
              extractedDrawingName: 'extracted-drawing-name-1',
              extractedNumberText: 'old-number-1',
            },
            {
              id: 'id-2',
              originalDrawingName: 'original-drawing-name-2',
              extractedDrawingName: 'extracted-drawing-name-2',
              extractedNumberText: 'old-number-2',
            },
          ],
        },
        AutoRenameActions.drawingNameAndNumberOverwritten({
          drawing: { id: 'id-1' } as DrawingRename,
          newDrawingName: 'name',
          newNumberText: 'number',
        })
      );

      expect(result.selectedRenameDrawings).toEqual([
        {
          id: 'id-1',
          originalDrawingName: 'original-drawing-name-1',
          extractedDrawingName: 'name',
          extractedNumberText: 'number',
        },
        {
          id: 'id-2',
          originalDrawingName: 'original-drawing-name-2',
          extractedDrawingName: 'extracted-drawing-name-2',
          extractedNumberText: 'old-number-2',
        },
      ]);
    });
  });

  describe('renameDrawingsFailure', () => {
    it('should cancel rename drawings in progress when rename drawings failed', () => {
      const result = autoRenameReducer(
        { ...state, isRenameDrawingsInProgress: true },
        AutoRenameActions.renameDrawingsFailure()
      );

      expect(result.isRenameDrawingsInProgress).toBeFalsy();
    });
  });

  describe('renameDrawingsSelected', () => {
    it('should show rename drawings are selected', () => {
      const result = autoRenameReducer(
        { ...state },
        AutoRenameActions.renameDrawingsSelected({
          selectedRenameDrawings: [
            {
              extractedDrawingName: 'extracted-drawing-name-1',
              id: 'id-1',
              originalDrawingName: 'original-drawing-name-1',
            },
          ],
        })
      );

      expect(result.selectedRenameDrawings).toEqual([
        {
          extractedDrawingName: 'extracted-drawing-name-1',
          id: 'id-1',
          originalDrawingName: 'original-drawing-name-1',
        },
      ]);
    });
  });

  describe('sheetNumberSnapshotAreaSelected', () => {
    it('should set sheet number as active snapshot mode', () => {
      const result = autoRenameReducer({ ...state }, AutoRenameActions.sheetNumberSnapshotAreaSelected());

      expect(result.activeSnapshotMode).toEqual(SnapshotMode.SheetNumber);
    });
  });

  describe('sheetNumberSnapshotEditSelectionClicked', () => {
    it('should set sheet number as active snapshot mode', () => {
      const result = autoRenameReducer({ ...state }, AutoRenameActions.sheetNumberSnapshotEditSelectionClicked());

      expect(result.activeSnapshotMode).toEqual(SnapshotMode.SheetNumber);
    });

    it('should reset sheet number snapshot image when sheet number snapshot edit selection is clicked', () => {
      const result = autoRenameReducer(
        { ...state, sheetNumberSnapshotImageUrl: 'url' },
        AutoRenameActions.sheetNumberSnapshotEditSelectionClicked()
      );

      expect(result.sheetNumberSnapshotImageUrl).toBeUndefined;
    });

    it('should reset sheet number snapshot coordinates when sheet number snapshot edit selection is clicked', () => {
      const result = autoRenameReducer(
        { ...state, sheetNumberSnapshotCoordinates: {} as PatternSearchArea },
        AutoRenameActions.sheetNumberSnapshotEditSelectionClicked()
      );

      expect(result.sheetNumberSnapshotCoordinates).toBeUndefined;
    });
  });

  describe('sheetNumberSnapshotCropSuccess', () => {
    it('should set sheet number snapshot image url when sheet number snapshot crop success', () => {
      const result = autoRenameReducer(
        { ...state },
        AutoRenameActions.sheetNumberSnapshotCropSuccess({ coordinates: {} as PatternSearchArea, imageUrl: 'url' })
      );

      expect(result.sheetNumberSnapshotImageUrl).toEqual('url');
    });

    it('should set sheet number snapshot coordinates when sheet number snapshot crop success', () => {
      const result = autoRenameReducer(
        { ...state },
        AutoRenameActions.sheetNumberSnapshotCropSuccess({ coordinates: {} as PatternSearchArea, imageUrl: 'url' })
      );

      expect(result.sheetNumberSnapshotCoordinates).toEqual({} as PatternSearchArea);
    });

    it('should set undefined as active snapshot mode when sheet number snapshot crop success', () => {
      const result = autoRenameReducer(
        { ...state, activeSnapshotMode: SnapshotMode.SheetNumber },
        AutoRenameActions.sheetNumberSnapshotCropSuccess({ coordinates: {} as PatternSearchArea, imageUrl: 'url' })
      );

      expect(result.activeSnapshotMode).toBeUndefined();
    });
  });

  describe('sheetNumberSnapshotCropFailure', () => {
    it('should set undefined as active snapshot mode when sheet number snapshot crop failure', () => {
      const result = autoRenameReducer(
        { ...state, activeSnapshotMode: SnapshotMode.SheetNumber },
        AutoRenameActions.sheetNumberSnapshotCropFailure()
      );

      expect(result.activeSnapshotMode).toBeUndefined();
    });
  });

  describe('snapshotSelectionSnackbarCancelClicked', () => {
    it('should set undefined as active snapshot mode when auto rename snapshot selection snackbar cancel clicked', () => {
      const result = autoRenameReducer(
        { ...state, activeSnapshotMode: SnapshotMode.DrawingName },
        AutoRenameActions.snapshotSelectionSnackbarCancelClicked()
      );

      expect(result.activeSnapshotMode).toBeUndefined();
    });
  });

  describe('snapshotSelectionPanelContinueClicked', () => {
    it('should open drawings selection panel when snapshot selection panel continue clicked', () => {
      const result = autoRenameReducer({ ...state }, AutoRenameActions.snapshotSelectionPanelContinueClicked());

      expect(result.isDrawingsSelectionPopupOpen).toBeTruthy();
    });

    it('should reset selected drawing images only to have active drawing image when snapshot selection panel continue clicked', () => {
      const result = autoRenameReducer(
        {
          ...state,
          selectedDrawingImages: [
            { id: 'id-1', name: 'name-1', imageUrl: 'image-url-1' },
            { id: 'id-2', name: 'name-2', imageUrl: 'image-url-2' },
          ],
          activeDrawingImage: { id: 'id-1', name: 'name-1', imageUrl: 'image-url-1' },
        },
        AutoRenameActions.snapshotSelectionPanelContinueClicked()
      );

      expect(result.selectedDrawingImages).toEqual([{ id: 'id-1', name: 'name-1', imageUrl: 'image-url-1' }]);
    });
  });

  describe('Metareducer clearFeatureState', () => {
    [
      AutoRenameActions.autoRenameCancelled,
      AutoRenameActions.autoRenameContainerDestroyed,
      AutoRenameActions.renameDrawingsSuccess,
      AutoRenameActions.snapshotSelectionPanelCancelClicked,
      AutoRenameActions.snapshotSelectionPanelClosed,
    ].forEach((clearAction) => {
      it(`should clear the state when clear state action ${clearAction.type} type is received`, () => {
        const populatedState = {
          activeSnapshotMode: SnapshotMode.DrawingName,
          activeDrawingImage: {} as DrawingImage,
          isDrawingsRenameReviewPopupOpen: true,
          isDrawingsSelectionPopupOpen: true,
          isImageTextExtractionInProgress: true,
          isRenameDrawingsInProgress: true,
          isSnapshotSelectionPanelOpen: true,
          drawingNameSnapshotCoordinates: {} as PatternSearchArea,
          drawingNameSnapshotImageUrl: 'url',
          renameDrawings: [{} as DrawingRename],
          selectedDrawingImages: [{} as DrawingImage],
          selectedRenameDrawings: [{} as DrawingRename],
          sheetNumberSnapshotCoordinates: {} as PatternSearchArea,
          sheetNumberSnapshotImageUrl: 'url',
          extractedDrawings: [{} as ExtractedImageText],
          batchProgressIndicator: 0,
          totalBatches: 0,
          completedBatches: 0,
        };
        const reducer = clearFeatureState(autoRenameReducer);
        const reducedState = reducer(populatedState, clearAction);

        expect(reducedState).toEqual(state);
      });
    });

    it('should NOT clear the state when a regular action is received', () => {
      const populatedState = {
        activeSnapshotMode: SnapshotMode.DrawingName,
        activeDrawingImage: {} as DrawingImage,
        isDrawingsRenameReviewPopupOpen: true,
        isDrawingsSelectionPopupOpen: true,
        isImageTextExtractionInProgress: true,
        isRenameDrawingsInProgress: true,
        isSnapshotSelectionPanelOpen: true,
        drawingNameSnapshotCoordinates: {} as PatternSearchArea,
        drawingNameSnapshotImageUrl: 'url',
        renameDrawings: [{} as DrawingRename],
        selectedDrawingImages: [{} as DrawingImage],
        selectedRenameDrawings: [{} as DrawingRename],
        sheetNumberSnapshotCoordinates: {} as PatternSearchArea,
        sheetNumberSnapshotImageUrl: 'url',
        extractedDrawings: [{} as ExtractedImageText],
        batchProgressIndicator: 0,
        totalBatches: 0,
        completedBatches: 0,
      };

      const reducer = clearFeatureState(autoRenameReducer);
      const reducedState = reducer(populatedState, { type: 'action' });

      expect(reducedState).toEqual(populatedState);
    });
  });
});
