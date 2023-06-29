import { Action } from '@ngrx/store';
import cloneDeep from 'lodash/cloneDeep';

import * as AutoRenameActions from './auto-rename.actions';
import { AutoRenameState, initialAutoRenameState, autoRenameReducer } from './auto-rename.reducer';
import { SnapshotMode } from '../models/snapshot-mode.enum';
import { PatternSearchArea } from '@hcworkspace/shared/estimating/autocount/model';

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
      const result = autoRenameReducer(state, AutoRenameActions.autoRenameStarted({ drawingImageUrl: 'url' }));

      expect(result.isSnapshotSelectionPanelOpen).toBeTruthy();
    });
    it('should set drawing image url when auto rename started', () => {
      const result = autoRenameReducer(state, AutoRenameActions.autoRenameStarted({ drawingImageUrl: 'url' }));

      expect(result.drawingImageUrl).toEqual('url');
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

  describe('drawingsSelectionPanelCancelled', () => {
    it('should close drawings selection panel when drawings selection panel cancelled', () => {
      const result = autoRenameReducer(
        { ...state, isDrawingsSelectionPopupOpen: true },
        AutoRenameActions.drawingsSelectionCancelClicked()
      );

      expect(result.isDrawingsSelectionPopupOpen).toBeFalsy();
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
          isDrawingsSelectionPopupOpen: true,
          isSnapshotSelectionPanelOpen: true,
          activeSnapshotMode: SnapshotMode.DrawingName,
          drawingImageUrl: 'url',
          drawingNameSnapshotCoordinates: {} as PatternSearchArea,
          drawingNameSnapshotImageUrl: 'url',
        },
        AutoRenameActions.snapshotSelectionPanelCancelClicked()
      );

      expect(result).toEqual(initialAutoRenameState);
    });
  });
});
