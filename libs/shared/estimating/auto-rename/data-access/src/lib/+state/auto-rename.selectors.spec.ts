import cloneDeep from 'lodash/cloneDeep';
import {
  AUTO_RENAME_FEATURE_KEY,
  AutoRenamePartialState,
  AutoRenameState,
  initialAutoRenameState,
} from './auto-rename.reducer';
import {
  getActiveSnapshotMode,
  getAutoRenameState,
  getDrawingImageUrl,
  getDrawingNameSnapshotImageUrl,
  getIsDrawingNameSnapshotAreaSelected,
  getIsDrawingsSelectionPopupOpen,
  getIsSnapshotSelectionPanelOpen,
} from './auto-rename.selectors';
import { SnapshotMode } from '../models/snapshot-mode.enum';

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
      featureState.drawingImageUrl = 'url';
      const result = getDrawingImageUrl(storeState);

      expect(result).toEqual('url');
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

  describe('getIsSnapshotSelectionPanelOpen', () => {
    it('should return the snapshot selection panel open', () => {
      featureState.isSnapshotSelectionPanelOpen = true;
      const result = getIsSnapshotSelectionPanelOpen(storeState);

      expect(result).toBeTruthy();
    });
  });

  describe('getDrawingNameSnapshotImageUrl', () => {
    it('should return the drawing name snapshot image url', () => {
      featureState.drawingNameSnapshotImageUrl = 'url';
      const result = getDrawingNameSnapshotImageUrl(storeState);

      expect(result).toEqual('url');
    });
  });
});
