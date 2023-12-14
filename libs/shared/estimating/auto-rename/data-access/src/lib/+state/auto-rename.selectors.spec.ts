import cloneDeep from 'lodash/cloneDeep';

import { DrawingImage, SnapshotMode } from '@hcworkspace/shared/estimating/auto-rename/model';
import { PatternSearchArea } from '@hcworkspace/shared/estimating/autocount/model';

import {
  AUTO_RENAME_FEATURE_KEY,
  AutoRenamePartialState,
  AutoRenameState,
  initialAutoRenameState,
} from './auto-rename.reducer';
import {
  getActiveSnapshotMode,
  getAutoRenameState,
  getActiveDrawingImage,
  getDrawingNameSnapshotImageUrl,
  getIsDrawingNameSnapshotAreaSelected,
  getIsDrawingsSelectionPopupOpen,
  getIsSnapshotSelectionPanelOpen,
  getSelectedDrawingImages,
  getIsSheetNumberSnapshotAreaSelected,
  getSheetNumberSnapshotImageUrl,
  getDrawingNameSnapshotCoordinates,
  getSheetNumberSnapshotCoordinates,
  getIsDrawingsRenameReviewPopupOpen,
  getIsImageTextExtractionInProgress,
  getRenameDrawings,
  getSelectedRenameDrawings,
  getExtractedDrawings,
  getProgressIndicator,
  getIsRenameDrawingsInProgress,
} from './auto-rename.selectors';

describe('Auto Rename Selectors', () => {
  let storeState: AutoRenamePartialState;
  let featureState: AutoRenameState;

  beforeEach(() => {
    featureState = cloneDeep(initialAutoRenameState);
    storeState = { [AUTO_RENAME_FEATURE_KEY]: featureState };
  });

  describe('getAutoRenameState', () => {
    it('should return the feature state', () => {
      const result = getAutoRenameState(storeState);
      expect(result).toEqual(initialAutoRenameState);
    });
  });

  describe('getActiveSnapshotMode', () => {
    it('should return the active snapshot mode', () => {
      featureState.activeSnapshotMode = SnapshotMode.DrawingName;
      const result = getActiveSnapshotMode(storeState);

      expect(result).toEqual(SnapshotMode.DrawingName);
    });
  });

  describe('getDrawingImageUrl', () => {
    it('should return the drawing image url', () => {
      featureState.activeDrawingImage = {} as DrawingImage;
      const result = getActiveDrawingImage(storeState);

      expect(result).toEqual({} as DrawingImage);
    });
  });

  describe('getDrawingNameSnapshotImageUrl', () => {
    it('should return the drawing name snapshot image url', () => {
      featureState.drawingNameSnapshotImageUrl = 'url';
      const result = getDrawingNameSnapshotImageUrl(storeState);

      expect(result).toEqual('url');
    });
  });

  describe('getDrawingNameSnapshotCoordinates', () => {
    it('should return the drawing name snapshot coordinates', () => {
      featureState.drawingNameSnapshotCoordinates = {} as PatternSearchArea;
      const result = getDrawingNameSnapshotCoordinates(storeState);

      expect(result).toEqual({} as PatternSearchArea);
    });
  });

  describe('getIsDrawingsSelectionPopupOpen', () => {
    it('should return the drawings selection popup open', () => {
      featureState.isDrawingsSelectionPopupOpen = true;
      const result = getIsDrawingsSelectionPopupOpen(storeState);

      expect(result).toBeTruthy();
    });
  });

  describe('getIsDrawingNameSnapshotAreaSelected', () => {
    it('should return the drawing name snapshot area is selected', () => {
      featureState.activeSnapshotMode = SnapshotMode.DrawingName;
      const result = getIsDrawingNameSnapshotAreaSelected(storeState);

      expect(result).toBeTruthy();
    });
  });

  describe('getIsDrawingsRenameReviewPopupOpen', () => {
    it('should return the drawings rename review popup open', () => {
      featureState.isDrawingsRenameReviewPopupOpen = true;
      const result = getIsDrawingsRenameReviewPopupOpen(storeState);

      expect(result).toBeTruthy();
    });
  });

  describe('getIsImageTextExtractionInProgress', () => {
    it('should return the image text extraction in progress', () => {
      featureState.isImageTextExtractionInProgress = true;
      const result = getIsImageTextExtractionInProgress(storeState);

      expect(result).toBeTruthy();
    });
  });

  describe('getIsRenameDrawingsInProgress', () => {
    it('should return the rename drawings in progress', () => {
      featureState.isRenameDrawingsInProgress = true;
      const result = getIsRenameDrawingsInProgress(storeState);

      expect(result).toBeTruthy();
    });
  });

  describe('getIsSheetNumberSnapshotAreaSelected', () => {
    it('should return the sheet number snapshot area is selected', () => {
      featureState.activeSnapshotMode = SnapshotMode.SheetNumber;
      const result = getIsSheetNumberSnapshotAreaSelected(storeState);

      expect(result).toBeTruthy();
    });
  });

  describe('getRenameDrawings', () => {
    it('should return the drawings for rename review', () => {
      featureState.renameDrawings = [
        {
          extractedDrawingName: 'extracted-drawing-name-1',
          id: 'id-1',
          originalDrawingName: 'original-drawing-name-1',
        },
        {
          extractedDrawingName: 'extracted-drawing-name-2',
          id: 'id-2',
          originalDrawingName: 'original-drawing-name-2',
        },
      ];
      const result = getRenameDrawings(storeState);

      expect(result).toEqual([
        {
          extractedDrawingName: 'extracted-drawing-name-1',
          id: 'id-1',
          originalDrawingName: 'original-drawing-name-1',
        },
        {
          extractedDrawingName: 'extracted-drawing-name-2',
          id: 'id-2',
          originalDrawingName: 'original-drawing-name-2',
        },
      ]);
    });
  });

  describe('getIsSnapshotSelectionPanelOpen', () => {
    it('should return the snapshot selection panel open', () => {
      featureState.isSnapshotSelectionPanelOpen = true;
      const result = getIsSnapshotSelectionPanelOpen(storeState);

      expect(result).toBeTruthy();
    });
  });

  describe('getSelectedDrawingImages', () => {
    it('should return the selected drawing images', () => {
      featureState.selectedDrawingImages = [{} as DrawingImage];
      const result = getSelectedDrawingImages(storeState);

      expect(result).toEqual([{} as DrawingImage]);
    });
  });

  describe('getSelectedRenameDrawings', () => {
    it('should return the selected rename drawings', () => {
      featureState.selectedRenameDrawings = [
        {
          extractedDrawingName: 'extracted-drawing-name-1',
          id: 'id-1',
          originalDrawingName: 'original-drawing-name-1',
        },
        {
          extractedDrawingName: 'extracted-drawing-name-2',
          id: 'id-2',
          originalDrawingName: 'original-drawing-name-2',
        },
      ];
      const result = getSelectedRenameDrawings(storeState);

      expect(result).toEqual([
        {
          extractedDrawingName: 'extracted-drawing-name-1',
          id: 'id-1',
          originalDrawingName: 'original-drawing-name-1',
        },
        {
          extractedDrawingName: 'extracted-drawing-name-2',
          id: 'id-2',
          originalDrawingName: 'original-drawing-name-2',
        },
      ]);
    });
  });

  describe('getExtractedDrawings', () => {
    it('should return the extracted drawings', () => {
      featureState.extractedDrawings = [
        { imageUrl: 'image-url-1', extractedTexts: [''] },
        { imageUrl: 'image-url-2', extractedTexts: ['test 1'] },
      ];
      const result = getExtractedDrawings(storeState);

      expect(result).toEqual([
        { imageUrl: 'image-url-1', extractedTexts: [''] },
        { imageUrl: 'image-url-2', extractedTexts: ['test 1'] },
      ]);
    });
  });

  describe('getProgressIndicator', () => {
    it('should return the progress indicator', () => {
      featureState.batchProgressIndicator = 50;
      const result = getProgressIndicator(storeState);

      expect(result).toEqual(50);
    });
  });

  describe('getSheetNumberSnapshotImageUrl', () => {
    it('should return the sheet number snapshot image url', () => {
      featureState.sheetNumberSnapshotImageUrl = 'url';
      const result = getSheetNumberSnapshotImageUrl(storeState);

      expect(result).toEqual('url');
    });
  });

  describe('getSheetNumberSnapshotCoordinates', () => {
    it('should return the sheet number snapshot coordinates', () => {
      featureState.sheetNumberSnapshotCoordinates = {} as PatternSearchArea;
      const result = getSheetNumberSnapshotCoordinates(storeState);

      expect(result).toEqual({} as PatternSearchArea);
    });
  });
});
