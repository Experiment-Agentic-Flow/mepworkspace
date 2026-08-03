import { BillOfMaterialsActions } from './bill-of-materials.actions';
import { initialBillOfMaterialsState, billOfMaterialsReducer } from './bill-of-materials.reducer';

describe('billOfMaterialsReducer', () => {
  it('should return the initial state for an unknown action', () => {
    const result = billOfMaterialsReducer(undefined, { type: '@@unknown' });
    expect(result).toEqual(initialBillOfMaterialsState);
  });

  it('should not mutate state on any action', () => {
    const result = billOfMaterialsReducer(
      initialBillOfMaterialsState,
      BillOfMaterialsActions.viewerReady({ apiVersion: '1.0' })
    );
    expect(result).not.toBe(initialBillOfMaterialsState);
  });

  describe('viewerReady', () => {
    it('should set ready to true', () => {
      const result = billOfMaterialsReducer(
        initialBillOfMaterialsState,
        BillOfMaterialsActions.viewerReady({ apiVersion: '2.1' })
      );
      expect(result.ready).toBe(true);
    });

    it('should store the apiVersion', () => {
      const result = billOfMaterialsReducer(
        initialBillOfMaterialsState,
        BillOfMaterialsActions.viewerReady({ apiVersion: '2.1' })
      );
      expect(result.apiVersion).toBe('2.1');
    });

    it('should not change other fields', () => {
      const state = {
        ...initialBillOfMaterialsState,
        selection: [{ modelId: 'm1', entities: [{ entityId: 1, guid: 'g1' }] }],
      };
      const result = billOfMaterialsReducer(state, BillOfMaterialsActions.viewerReady({ apiVersion: '1.0' }));
      expect(result.selection).toEqual(state.selection);
    });
  });

  describe('viewerSelectionChanged', () => {
    it('should replace the selection with the new refs', () => {
      const refs = [
        {
          modelId: 'm1',
          entities: [
            { entityId: 1, guid: 'g1' },
            { entityId: 2, guid: 'g2' },
          ],
        },
      ];
      const result = billOfMaterialsReducer(
        initialBillOfMaterialsState,
        BillOfMaterialsActions.viewerSelectionChanged({ refs })
      );
      expect(result.selection).toEqual(refs);
    });

    it('should replace a previous selection entirely', () => {
      const state = {
        ...initialBillOfMaterialsState,
        selection: [{ modelId: 'm1', entities: [{ entityId: 1, guid: 'g1' }] }],
      };
      const newRefs = [{ modelId: 'm2', entities: [{ entityId: 2, guid: 'g2' }] }];
      const result = billOfMaterialsReducer(state, BillOfMaterialsActions.viewerSelectionChanged({ refs: newRefs }));
      expect(result.selection).toEqual(newRefs);
    });

    it('should clear the selection when refs is an empty array', () => {
      const state = {
        ...initialBillOfMaterialsState,
        selection: [{ modelId: 'm1', entities: [{ entityId: 1, guid: 'g1' }] }],
      };
      const result = billOfMaterialsReducer(state, BillOfMaterialsActions.viewerSelectionChanged({ refs: [] }));
      expect(result.selection).toEqual([]);
    });
  });

  describe('modelLoaded', () => {
    it('should add a new modelId to loadedModelIds', () => {
      const result = billOfMaterialsReducer(
        initialBillOfMaterialsState,
        BillOfMaterialsActions.modelLoaded({ modelId: 'm1' })
      );
      expect(result.loadedModelIds).toContain('m1');
    });

    it('should not duplicate a modelId that is already in loadedModelIds', () => {
      const state = { ...initialBillOfMaterialsState, loadedModelIds: ['m1'] };
      const result = billOfMaterialsReducer(state, BillOfMaterialsActions.modelLoaded({ modelId: 'm1' }));
      expect(result.loadedModelIds).toEqual(['m1']);
    });

    it('should append to existing loadedModelIds', () => {
      const state = { ...initialBillOfMaterialsState, loadedModelIds: ['m1'] };
      const result = billOfMaterialsReducer(state, BillOfMaterialsActions.modelLoaded({ modelId: 'm2' }));
      expect(result.loadedModelIds).toEqual(['m1', 'm2']);
    });
  });

  describe('unloadModel (command)', () => {
    it('should NOT write state - loadedModelIds shrinks only on the modelUnloaded notification', () => {
      const state = { ...initialBillOfMaterialsState, loadedModelIds: ['m1', 'm2'] };
      const result = billOfMaterialsReducer(state, BillOfMaterialsActions.unloadModel({ modelId: 'm1' }));
      expect(result.loadedModelIds).toEqual(['m1', 'm2']);
    });
  });

  describe('modelUnloaded', () => {
    it('should remove the specified modelId from loadedModelIds', () => {
      const state = { ...initialBillOfMaterialsState, loadedModelIds: ['m1', 'm2'] };
      const result = billOfMaterialsReducer(state, BillOfMaterialsActions.modelUnloaded({ modelId: 'm1' }));
      expect(result.loadedModelIds).toEqual(['m2']);
    });

    it('should be a no-op when the modelId is not loaded', () => {
      const state = { ...initialBillOfMaterialsState, loadedModelIds: ['m1'] };
      const result = billOfMaterialsReducer(state, BillOfMaterialsActions.modelUnloaded({ modelId: 'unknown' }));
      expect(result.loadedModelIds).toEqual(['m1']);
    });

    it('should result in an empty array when the last model is unloaded', () => {
      const state = { ...initialBillOfMaterialsState, loadedModelIds: ['m1'] };
      const result = billOfMaterialsReducer(state, BillOfMaterialsActions.modelUnloaded({ modelId: 'm1' }));
      expect(result.loadedModelIds).toEqual([]);
    });
  });

  describe('viewerDisposed / viewerDetached', () => {
    const populated = {
      ready: true,
      apiVersion: '2.0.0',
      selection: [{ modelId: 'm1', entities: [{ entityId: 1, guid: 'g1' }] }],
      loadedModelIds: ['m1', 'm2'],
      lastError: { modelId: 'm1', error: 'boom' },
      incompatible: null,
    };

    it('viewerDisposed should reset the slice to the initial state', () => {
      const result = billOfMaterialsReducer(populated, BillOfMaterialsActions.viewerDisposed());
      expect(result).toEqual(initialBillOfMaterialsState);
    });

    it('viewerDetached should reset the slice to the initial state', () => {
      const result = billOfMaterialsReducer(populated, BillOfMaterialsActions.viewerDetached());
      expect(result).toEqual(initialBillOfMaterialsState);
    });
  });

  describe('viewerIncompatible', () => {
    it('should record the version mismatch and reset everything else', () => {
      const state = { ...initialBillOfMaterialsState, ready: true, loadedModelIds: ['m1'] };
      const result = billOfMaterialsReducer(
        state,
        BillOfMaterialsActions.viewerIncompatible({ hostVersion: '2.0.0', remoteVersion: '1.1.0' })
      );
      expect(result.incompatible).toEqual({ hostVersion: '2.0.0', remoteVersion: '1.1.0' });
      expect(result.ready).toBe(false);
      expect(result.loadedModelIds).toEqual([]);
    });
  });

  describe('modelError', () => {
    it('should set lastError with the modelId and error message', () => {
      const result = billOfMaterialsReducer(
        initialBillOfMaterialsState,
        BillOfMaterialsActions.modelError({ modelId: 'm1', error: 'load failed' })
      );
      expect(result.lastError).toEqual({ modelId: 'm1', error: 'load failed' });
    });

    it('should replace a previous lastError', () => {
      const state = { ...initialBillOfMaterialsState, lastError: { modelId: 'old', error: 'old error' } };
      const result = billOfMaterialsReducer(
        state,
        BillOfMaterialsActions.modelError({ modelId: 'm2', error: 'new error' })
      );
      expect(result.lastError).toEqual({ modelId: 'm2', error: 'new error' });
    });
  });
});
