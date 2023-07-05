import { Action } from '@ngrx/store';
import cloneDeep from 'lodash/cloneDeep';

import { PatternSearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingImage, SnapshotMode } from '@hcworkspace/shared/estimating/auto-rename/model';

import * as AutoRenameActions from './auto-rename.actions';
import { AutoRenameState, initialAutoRenameState, autoRenameReducer, clearFeatureState } from './auto-rename.reducer';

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

  describe('sheetNumberSnapshotAreaSelected', () => {
    it('should set sheet number as active snapshot mode', () => {
      const result = autoRenameReducer(state, AutoRenameActions.sheetNumberSnapshotAreaSelected());

      expect(result.activeSnapshotMode).toEqual(SnapshotMode.SheetNumber);
    });
  });

  describe('sheetNumberSnapshotEditSelectionClicked', () => {
    it('should set sheet number as active snapshot mode', () => {
      const result = autoRenameReducer(state, AutoRenameActions.sheetNumberSnapshotEditSelectionClicked());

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
        state,
        AutoRenameActions.sheetNumberSnapshotCropSuccess({ coordinates: {} as PatternSearchArea, imageUrl: 'url' })
      );

      expect(result.sheetNumberSnapshotImageUrl).toEqual('url');
    });

    it('should set sheet number snapshot coordinates when sheet number snapshot crop success', () => {
      const result = autoRenameReducer(
        state,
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
      const result = autoRenameReducer(state, AutoRenameActions.snapshotSelectionPanelContinueClicked());

      expect(result.isDrawingsSelectionPopupOpen).toBeTruthy();
    });
  });

  describe('Metareducer clearFeatureState', () => {
    [
      AutoRenameActions.autoRenameCancelled,
      AutoRenameActions.autoRenameContainerDestroyed,
      AutoRenameActions.snapshotSelectionPanelCancelClicked,
    ].forEach((clearAction) => {
      it(`should clear the state when clear state action ${clearAction.type} type is received`, () => {
        const populatedState = {
          activeSnapshotMode: SnapshotMode.DrawingName,
          activeDrawingImage: {} as DrawingImage,
          isDrawingsSelectionPopupOpen: true,
          isSnapshotSelectionPanelOpen: true,
          drawingNameSnapshotCoordinates: {} as PatternSearchArea,
          drawingNameSnapshotImageUrl: 'url',
          selectedDrawingImages: [{} as DrawingImage],
          sheetNumberSnapshotCoordinates: {} as PatternSearchArea,
          sheetNumberSnapshotImageUrl: 'url',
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
        isDrawingsSelectionPopupOpen: true,
        isSnapshotSelectionPanelOpen: true,
        drawingNameSnapshotCoordinates: {} as PatternSearchArea,
        drawingNameSnapshotImageUrl: 'url',
        selectedDrawingImages: [{} as DrawingImage],
        sheetNumberSnapshotCoordinates: {} as PatternSearchArea,
        sheetNumberSnapshotImageUrl: 'url',
      };

      const reducer = clearFeatureState(autoRenameReducer);
      const reducedState = reducer(populatedState, { type: 'action' });

      expect(reducedState).toEqual(populatedState);
    });
  });
});
