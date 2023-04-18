import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { initialState, SharedTakeoffPartialState, SHARED_TAKEOFF_FEATURE_KEY } from '../shared-takeoff.reducer';
import { getIsTakeoffPanelBusy, getIsTakeoffPanelOpen } from './takeoff-panel.selectors';

describe('Shared Takeoff Selectors', () => {
  let state: SharedTakeoffPartialState;

  beforeEach(() => {
    state = {
      sharedTakeoff: { ...initialState },
    };
  });

  describe('getIsTakeoffPanelOpen', () => {
    it('should return isTakeoffPanelOpen status', () => {
      state[SHARED_TAKEOFF_FEATURE_KEY].isTakeoffPanelOpen = true;

      const result = getIsTakeoffPanelOpen(state);

      expect(result).toEqual(true);
    });
  });

  describe('getIsTakeoffPanelBusy', () => {
    it('should return false if isTakeoffPanelBusy is NOT set', () => {
      state[SHARED_TAKEOFF_FEATURE_KEY];

      const result = getIsTakeoffPanelBusy(state);

      expect(result).toEqual(false);
    });

    it('should return true if isTakeoffPanelBusy is set', () => {
      state[SHARED_TAKEOFF_FEATURE_KEY].isTakeoffPanelBusy = true;

      const result = getIsTakeoffPanelBusy(state);

      expect(result).toEqual(true);
    });
  });
});
