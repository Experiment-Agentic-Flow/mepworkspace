import {
  getActiveTakeoff,
  getIsTakeoffActive,
  getIsTakeoffPanelOpen,
  getTakeoffCount,
  getTakeoffLength,
  getTakeoffQuantityReadOnly,
} from './shared-takeoff.selectors';
import { initialState, SharedTakeoffPartialState, SHARED_TAKEOFF_FEATURE_KEY } from './shared-takeoff.reducer';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

describe('Livecount Jobs Selectors', () => {
  let state: SharedTakeoffPartialState;

  beforeEach(() => {
    state = {
      sharedTakeoff: { ...initialState },
    };
  });

  describe('getActiveTakeoff', () => {
    it('should return activeTakeoff', () => {
      const activeTakeoff = <any>{};
      state[SHARED_TAKEOFF_FEATURE_KEY].activeTakeoff = activeTakeoff;

      const result = getActiveTakeoff(state);

      expect(result).toEqual(activeTakeoff);
    });
  });

  describe('getTakeoffCount', () => {
    it('should return activeTakeoff', () => {
      const activeTakeoff = <any>{ count: 123 };
      state[SHARED_TAKEOFF_FEATURE_KEY].activeTakeoff = activeTakeoff;

      const result = getTakeoffCount(state);

      expect(result).toEqual(123);
    });
  });

  describe('getTakeoffLength', () => {
    it('should return activeTakeoff', () => {
      const activeTakeoff = <any>{ length: 123 };
      state[SHARED_TAKEOFF_FEATURE_KEY].activeTakeoff = activeTakeoff;

      const result = getTakeoffLength(state);

      expect(result).toEqual(123);
    });
  });

  describe('getIsTakeoffPanelOpen', () => {
    it('should return isTakeoffPanelOpen status', () => {
      state[SHARED_TAKEOFF_FEATURE_KEY].isTakeoffPanelOpen = true;

      const result = getIsTakeoffPanelOpen(state);

      expect(result).toEqual(true);
    });
  });

  describe('getIsTakeoffActive', () => {
    it('should return false if activeTakeoff is NOT set', () => {
      const result = getIsTakeoffActive(state);

      expect(result).toEqual(false);
    });

    it('should return true if activeTakeoff is set', () => {
      state[SHARED_TAKEOFF_FEATURE_KEY].activeTakeoff = {
        count: 1,
        length: 1,
        measureType: ItemMeasureType.Count,
      };

      const result = getIsTakeoffActive(state);

      expect(result).toEqual(true);
    });
  });

  describe('getTakeoffQuantityReadOnly', () => {
    it('should return isTakeoffQuantityReadOnly status', () => {
      state[SHARED_TAKEOFF_FEATURE_KEY].isTakeoffQuantityReadOnly = true;

      const result = getTakeoffQuantityReadOnly(state);

      expect(result).toEqual(true);
    });
  });
});
