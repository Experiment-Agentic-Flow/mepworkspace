import { Viewer3DActions } from './viewer-3d.actions';
import { initialViewer3DState, viewer3DReducer } from './viewer-3d.reducer';

describe('viewer3DReducer', () => {
  it('should return the initial state for an unknown action', () => {
    const result = viewer3DReducer(undefined, { type: '@@unknown' });
    expect(result).toEqual(initialViewer3DState);
  });

  it('should not mutate state on any action', () => {
    const result = viewer3DReducer(initialViewer3DState, Viewer3DActions.viewerReady({ apiVersion: '1.0' }));
    expect(result).not.toBe(initialViewer3DState);
  });

  describe('viewerReady', () => {
    it('should set ready to true', () => {
      const result = viewer3DReducer(initialViewer3DState, Viewer3DActions.viewerReady({ apiVersion: '2.1' }));
      expect(result.ready).toBe(true);
    });

    it('should store the apiVersion', () => {
      const result = viewer3DReducer(initialViewer3DState, Viewer3DActions.viewerReady({ apiVersion: '2.1' }));
      expect(result.apiVersion).toBe('2.1');
    });

    it('should not change other fields', () => {
      const state = { ...initialViewer3DState, selection: [{ modelId: 'm1', guids: ['g1'] }] };
      const result = viewer3DReducer(state, Viewer3DActions.viewerReady({ apiVersion: '1.0' }));
      expect(result.selection).toEqual(state.selection);
    });
  });

  describe('viewerSelectionChanged', () => {
    it('should replace the selection with the new refs', () => {
      const refs = [{ modelId: 'm1', guids: ['g1', 'g2'] }];
      const result = viewer3DReducer(initialViewer3DState, Viewer3DActions.viewerSelectionChanged({ refs }));
      expect(result.selection).toEqual(refs);
    });

    it('should replace a previous selection entirely', () => {
      const state = { ...initialViewer3DState, selection: [{ modelId: 'm1', guids: ['g1'] }] };
      const newRefs = [{ modelId: 'm2', guids: ['g2'] }];
      const result = viewer3DReducer(state, Viewer3DActions.viewerSelectionChanged({ refs: newRefs }));
      expect(result.selection).toEqual(newRefs);
    });

    it('should clear the selection when refs is an empty array', () => {
      const state = { ...initialViewer3DState, selection: [{ modelId: 'm1', guids: ['g1'] }] };
      const result = viewer3DReducer(state, Viewer3DActions.viewerSelectionChanged({ refs: [] }));
      expect(result.selection).toEqual([]);
    });
  });

  describe('modelLoaded', () => {
    it('should add a new modelId to loadedModelIds', () => {
      const result = viewer3DReducer(initialViewer3DState, Viewer3DActions.modelLoaded({ modelId: 'm1' }));
      expect(result.loadedModelIds).toContain('m1');
    });

    it('should not duplicate a modelId that is already in loadedModelIds', () => {
      const state = { ...initialViewer3DState, loadedModelIds: ['m1'] };
      const result = viewer3DReducer(state, Viewer3DActions.modelLoaded({ modelId: 'm1' }));
      expect(result.loadedModelIds).toEqual(['m1']);
    });

    it('should append to existing loadedModelIds', () => {
      const state = { ...initialViewer3DState, loadedModelIds: ['m1'] };
      const result = viewer3DReducer(state, Viewer3DActions.modelLoaded({ modelId: 'm2' }));
      expect(result.loadedModelIds).toEqual(['m1', 'm2']);
    });
  });

  describe('unloadModel', () => {
    it('should remove the specified modelId from loadedModelIds', () => {
      const state = { ...initialViewer3DState, loadedModelIds: ['m1', 'm2'] };
      const result = viewer3DReducer(state, Viewer3DActions.unloadModel({ modelId: 'm1' }));
      expect(result.loadedModelIds).toEqual(['m2']);
    });

    it('should be a no-op when the modelId is not loaded', () => {
      const state = { ...initialViewer3DState, loadedModelIds: ['m1'] };
      const result = viewer3DReducer(state, Viewer3DActions.unloadModel({ modelId: 'unknown' }));
      expect(result.loadedModelIds).toEqual(['m1']);
    });

    it('should result in an empty array when the last model is unloaded', () => {
      const state = { ...initialViewer3DState, loadedModelIds: ['m1'] };
      const result = viewer3DReducer(state, Viewer3DActions.unloadModel({ modelId: 'm1' }));
      expect(result.loadedModelIds).toEqual([]);
    });
  });

  describe('modelError', () => {
    it('should set lastError with the modelId and error message', () => {
      const result = viewer3DReducer(
        initialViewer3DState,
        Viewer3DActions.modelError({ modelId: 'm1', error: 'load failed' }),
      );
      expect(result.lastError).toEqual({ modelId: 'm1', error: 'load failed' });
    });

    it('should replace a previous lastError', () => {
      const state = { ...initialViewer3DState, lastError: { modelId: 'old', error: 'old error' } };
      const result = viewer3DReducer(state, Viewer3DActions.modelError({ modelId: 'm2', error: 'new error' }));
      expect(result.lastError).toEqual({ modelId: 'm2', error: 'new error' });
    });
  });
});

