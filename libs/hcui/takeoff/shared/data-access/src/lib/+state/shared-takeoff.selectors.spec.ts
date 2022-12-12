import { getIsTakeoffPanelOpen } from './shared-takeoff.selectors';
import {  initialState, SharedTakeoffPartialState, SharedTakeoffState, SHARED_TAKEOFF_FEATURE_KEY } from './shared-takeoff.reducer';

describe('Livecount Jobs Selectors', () => {
  let state: SharedTakeoffPartialState;

  beforeEach(() => {
    state = {
      sharedTakeoff: initialState
    };
  });

  describe('getIsTakeoffPanelOpen', () => {
    it('should return isTakeoffPanelOpen status', () => {
      
      state[SHARED_TAKEOFF_FEATURE_KEY].isTakeoffPanelOpen = true;

      const result = getIsTakeoffPanelOpen(state);

      expect(result).toEqual(true);
    });
  });
});
