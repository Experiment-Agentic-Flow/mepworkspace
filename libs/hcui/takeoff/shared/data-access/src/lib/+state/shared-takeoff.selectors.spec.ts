import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { initialState, SharedTakeoffPartialState, SHARED_TAKEOFF_FEATURE_KEY } from './shared-takeoff.reducer';
import {
  getActiveTakeoff,
  getIsTakeoffActive,
  getIsTakeoffLoaded,
  getIsTakeoffMeasureTypeReadOnly,
  getIsTakeoffPanelOpen,
  getTakeoffCount,
  getTakeoffLength
} from './shared-takeoff.selectors';

describe('Shared Takeoff Selectors', () => {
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

  describe('getIsTakeoffMeasureTypeReadOnly', () => {
    it('should return getIsTakeoffMeasureTypeReadOnly', () => {
      const isTakeoffMeasureTypeReadOnly = false;
      state[SHARED_TAKEOFF_FEATURE_KEY].isTakeoffMeasureTypeReadOnly = isTakeoffMeasureTypeReadOnly;

      const result = getIsTakeoffMeasureTypeReadOnly(state);

      expect(result).toEqual(isTakeoffMeasureTypeReadOnly);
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
      state[SHARED_TAKEOFF_FEATURE_KEY].activeTakeoff = <any>{
        count: 1,
        length: 1,
        measureType: ItemMeasureType.Count,
      };

      const result = getIsTakeoffActive(state);

      expect(result).toEqual(true);
    });
  });

  describe('getIsTakeoffLoaded', () => {
    it('should return false if isLoaded is NOT set', () => {
      const result = getIsTakeoffActive(state);

      expect(result).toEqual(false);
    });

    it('should return true if isLoaded is set', () => {
      state[SHARED_TAKEOFF_FEATURE_KEY].isLoaded = true;

      const result = getIsTakeoffLoaded(state);

      expect(result).toEqual(true);
    });
  });
});
