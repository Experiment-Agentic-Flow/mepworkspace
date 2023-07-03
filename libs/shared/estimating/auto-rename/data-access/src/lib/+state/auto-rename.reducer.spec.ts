import { Action } from '@ngrx/store';
import cloneDeep from 'lodash/cloneDeep';

import { PatternSearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingImage, SnapshotMode } from '@hcworkspace/shared/estimating/auto-rename/model';

import * as AutoRenameActions from './auto-rename.actions';
import { AutoRenameState, initialAutoRenameState, autoRenameReducer } from './auto-rename.reducer';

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
    it('should open the auto rename selection panel', () => {
      const result = autoRenameReducer(
        state,
        AutoRenameActions.autoRenameStarted({ activeDrawingImage: {} as DrawingImage })
      );

      expect(result.isSnapshotSelectionPanelOpen).toBeTruthy();
    });
    it('should set active drawing image when auto rename started', () => {
      const result = autoRenameReducer(
        state,
        AutoRenameActions.autoRenameStarted({ activeDrawingImage: {} as DrawingImage })
      );

      expect(result.activeDrawingImage).toEqual({} as DrawingImage);
    });
    it('should select active drawing image as defult', () => {
      const result = autoRenameReducer(
        state,
        AutoRenameActions.autoRenameStarted({ activeDrawingImage: {} as DrawingImage })
      );

      expect(result.selectedDrawingImages).toEqual([{} as DrawingImage]);
    });
  });

  describe('drawingNameSnapshotAreaSelected', () => {
    it('should set drawing name as active snapshot mode', () => {
      const result = autoRenameReducer(state, AutoRenameActions.drawingNameSnapshotAreaSelected());

      expect(result.activeSnapshotMode).toEqual(SnapshotMode.DrawingName);
    });
  });

  describe('drawingNameSnapshotEditSelectionClicked', () => {
    it('should set drawing name as active snapshot mode', () => {
      const result = autoRenameReducer(state, AutoRenameActions.drawingNameSnapshotEditSelectionClicked());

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
        state,
        AutoRenameActions.drawingNameSnapshotCropSuccess({ coordinates: {} as PatternSearchArea, imageUrl: 'url' })
      );

      expect(result.drawingNameSnapshotImageUrl).toEqual('url');
    });

    it('should set drawing name snapshot coordinates when drawing name snapshot crop success', () => {
      const result = autoRenameReducer(
        state,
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

  describe('drawingsSelectionCancelClicked', () => {
    it('should close drawings selection panel when drawings selection cancel clicked', () => {
      const result = autoRenameReducer(
        { ...state, isDrawingsSelectionPopupOpen: true },
        AutoRenameActions.drawingsSelectionCancelClicked()
      );

      expect(result.isDrawingsSelectionPopupOpen).toBeFalsy();
    });

    it('should reset selected drawing images only to have active drawing image when drawings selection cancel clicked', () => {
      const result = autoRenameReducer(
        {
          ...state,
          selectedDrawingImages: [
            { id: 'id-1', name: 'name-1', imageUrl: 'image-url-1' },
            { id: 'id-2', name: 'name-2', imageUrl: 'image-url-2' },
          ],
          activeDrawingImage: { id: 'id-1', name: 'name-1', imageUrl: 'image-url-1' },
        },
        AutoRenameActions.drawingsSelectionCancelClicked()
      );

      expect(result.selectedDrawingImages).toEqual([{ id: 'id-1', name: 'name-1', imageUrl: 'image-url-1' }]);
    });
  });

  describe('drawingImagesSelected', () => {
    it('should set selected drawing images', () => {
      const result = autoRenameReducer(
        state,
        AutoRenameActions.drawingImagesSelected({ selectedDrawingImages: [{} as DrawingImage] })
      );

      expect(result.selectedDrawingImages).toEqual([{} as DrawingImage]);
    });
  });

  describe('snapshotSelectionCancelled', () => {
    it('should set undefined as active snapshot mode when auto rename taking snapshot selection cancelled', () => {
      const result = autoRenameReducer(
        { ...state, activeSnapshotMode: SnapshotMode.DrawingName },
        AutoRenameActions.snapshotSelectionCancelled()
      );

      expect(result.activeSnapshotMode).toBeUndefined();
    });
  });

  describe('snapshotSelectionPanelContinueClicked', () => {
    it('should open drawings selection panel when snapshot selection panel continue clicked', () => {
      const result = autoRenameReducer(state, AutoRenameActions.snapshotSelectionPanelContinueClicked());

      expect(result.isDrawingsSelectionPopupOpen).toBeTruthy();
    });
  });

  describe('snapshotSelectionPanelCancelClicked', () => {
    it('should reset initial state when snapshot selection panel cancel clicked', () => {
      const result = autoRenameReducer(
        {
          ...state,
          activeSnapshotMode: SnapshotMode.DrawingName,
          activeDrawingImage: {} as DrawingImage,
          isDrawingsSelectionPopupOpen: true,
          isSnapshotSelectionPanelOpen: true,
          drawingNameSnapshotCoordinates: {} as PatternSearchArea,
          drawingNameSnapshotImageUrl: 'url',
          selectedDrawingImages: [{} as DrawingImage],
        },
        AutoRenameActions.snapshotSelectionPanelCancelClicked()
      );

      expect(result).toEqual(initialAutoRenameState);
    });
  });
});
