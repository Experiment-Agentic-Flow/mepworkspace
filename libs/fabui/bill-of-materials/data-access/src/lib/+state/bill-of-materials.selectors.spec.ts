import {
  initialBillOfMaterialsState,
  BILL_OF_MATERIALS_FEATURE_KEY,
  BillOfMaterialsState,
} from './bill-of-materials.reducer';
import {
  selectBillOfMaterialsApiVersion,
  selectBillOfMaterialsIncompatible,
  selectBillOfMaterialsLastError,
  selectBillOfMaterialsLoadedModelIds,
  selectBillOfMaterialsReady,
  selectBillOfMaterialsSelection,
  selectBillOfMaterialsState,
} from './bill-of-materials.selectors';

const buildState = (partial: Partial<BillOfMaterialsState> = {}): Record<string, BillOfMaterialsState> => ({
  [BILL_OF_MATERIALS_FEATURE_KEY]: { ...initialBillOfMaterialsState, ...partial },
});

describe('viewer-3d selectors', () => {
  describe('selectBillOfMaterialsState', () => {
    it('should select the viewer-3d feature slice', () => {
      const state = buildState({ ready: true });
      expect(selectBillOfMaterialsState(state)).toEqual(state[BILL_OF_MATERIALS_FEATURE_KEY]);
    });
  });

  describe('selectBillOfMaterialsReady', () => {
    it('should return false from the initial state', () => {
      expect(selectBillOfMaterialsReady(buildState())).toBe(false);
    });

    it('should return true when the viewer is ready', () => {
      expect(selectBillOfMaterialsReady(buildState({ ready: true }))).toBe(true);
    });
  });

  describe('selectBillOfMaterialsApiVersion', () => {
    it('should return null from the initial state', () => {
      expect(selectBillOfMaterialsApiVersion(buildState())).toBeNull();
    });

    it('should return the stored apiVersion', () => {
      expect(selectBillOfMaterialsApiVersion(buildState({ apiVersion: '2.1' }))).toBe('2.1');
    });
  });

  describe('selectBillOfMaterialsSelection', () => {
    it('should return an empty array from the initial state', () => {
      expect(selectBillOfMaterialsSelection(buildState())).toEqual([]);
    });

    it('should return the current selection', () => {
      const selection = [{ modelId: 'm1', entities: [{ entityId: 1, guid: 'g1' }] }];
      expect(selectBillOfMaterialsSelection(buildState({ selection }))).toEqual(selection);
    });
  });

  describe('selectBillOfMaterialsLoadedModelIds', () => {
    it('should return an empty array from the initial state', () => {
      expect(selectBillOfMaterialsLoadedModelIds(buildState())).toEqual([]);
    });

    it('should return the loaded model ids', () => {
      expect(selectBillOfMaterialsLoadedModelIds(buildState({ loadedModelIds: ['m1', 'm2'] }))).toEqual(['m1', 'm2']);
    });
  });

  describe('selectBillOfMaterialsLastError', () => {
    it('should return null from the initial state', () => {
      expect(selectBillOfMaterialsLastError(buildState())).toBeNull();
    });

    it('should return the last error', () => {
      const lastError = { modelId: 'm1', error: 'failed' };
      expect(selectBillOfMaterialsLastError(buildState({ lastError }))).toEqual(lastError);
    });
  });

  describe('selectBillOfMaterialsIncompatible', () => {
    it('should return null from the initial state', () => {
      expect(selectBillOfMaterialsIncompatible(buildState())).toBeNull();
    });

    it('should return the version mismatch details', () => {
      const incompatible = { hostVersion: '2.0.0', remoteVersion: '1.1.0' };
      expect(selectBillOfMaterialsIncompatible(buildState({ incompatible }))).toEqual(incompatible);
    });
  });
});
