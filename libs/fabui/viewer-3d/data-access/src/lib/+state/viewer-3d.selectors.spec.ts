import { initialViewer3DState, VIEWER_3D_FEATURE_KEY, Viewer3DState } from './viewer-3d.reducer';
import {
  selectViewer3DApiVersion,
  selectViewer3DIncompatible,
  selectViewer3DLastError,
  selectViewer3DLoadedModelIds,
  selectViewer3DReady,
  selectViewer3DSelection,
  selectViewer3DState,
} from './viewer-3d.selectors';

const buildState = (partial: Partial<Viewer3DState> = {}): Record<string, Viewer3DState> => ({
  [VIEWER_3D_FEATURE_KEY]: { ...initialViewer3DState, ...partial },
});

describe('viewer-3d selectors', () => {
  describe('selectViewer3DState', () => {
    it('should select the viewer-3d feature slice', () => {
      const state = buildState({ ready: true });
      expect(selectViewer3DState(state)).toEqual(state[VIEWER_3D_FEATURE_KEY]);
    });
  });

  describe('selectViewer3DReady', () => {
    it('should return false from the initial state', () => {
      expect(selectViewer3DReady(buildState())).toBe(false);
    });

    it('should return true when the viewer is ready', () => {
      expect(selectViewer3DReady(buildState({ ready: true }))).toBe(true);
    });
  });

  describe('selectViewer3DApiVersion', () => {
    it('should return null from the initial state', () => {
      expect(selectViewer3DApiVersion(buildState())).toBeNull();
    });

    it('should return the stored apiVersion', () => {
      expect(selectViewer3DApiVersion(buildState({ apiVersion: '2.1' }))).toBe('2.1');
    });
  });

  describe('selectViewer3DSelection', () => {
    it('should return an empty array from the initial state', () => {
      expect(selectViewer3DSelection(buildState())).toEqual([]);
    });

    it('should return the current selection', () => {
      const selection = [{ modelId: 'm1', entities: [{ entityId: 1, guid: 'g1' }] }];
      expect(selectViewer3DSelection(buildState({ selection }))).toEqual(selection);
    });
  });

  describe('selectViewer3DLoadedModelIds', () => {
    it('should return an empty array from the initial state', () => {
      expect(selectViewer3DLoadedModelIds(buildState())).toEqual([]);
    });

    it('should return the loaded model ids', () => {
      expect(selectViewer3DLoadedModelIds(buildState({ loadedModelIds: ['m1', 'm2'] }))).toEqual(['m1', 'm2']);
    });
  });

  describe('selectViewer3DLastError', () => {
    it('should return null from the initial state', () => {
      expect(selectViewer3DLastError(buildState())).toBeNull();
    });

    it('should return the last error', () => {
      const lastError = { modelId: 'm1', error: 'failed' };
      expect(selectViewer3DLastError(buildState({ lastError }))).toEqual(lastError);
    });
  });

  describe('selectViewer3DIncompatible', () => {
    it('should return null from the initial state', () => {
      expect(selectViewer3DIncompatible(buildState())).toBeNull();
    });

    it('should return the version mismatch details', () => {
      const incompatible = { hostVersion: '2.0.0', remoteVersion: '1.1.0' };
      expect(selectViewer3DIncompatible(buildState({ incompatible }))).toEqual(incompatible);
    });
  });
});

