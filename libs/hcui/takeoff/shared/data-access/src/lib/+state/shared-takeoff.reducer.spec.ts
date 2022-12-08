import { SearchResult, SelectedMatch } from '@hcworkspace/shared/estimating/autocount/model';
import { cancelTakeoff, endTakeoff, startTakeoff, takeoffPanelClosed } from './shared-takeoff.actions';
import { initialState, sharedTakeoffReducer, SharedTakeoffState } from './shared-takeoff.reducer';

describe('SharedTakeoffReducer', () => {
  beforeEach(() => {});

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;

      const result = sharedTakeoffReducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });

  describe('startTakeoff', () => {
    it('should set the the panel to open', () => {
      const state = {
        isTakeoffPanelOpen: false,
      } as SharedTakeoffState;

      const result = sharedTakeoffReducer(state, startTakeoff());

      expect(result.isTakeoffPanelOpen).toEqual(true);
    });
  });

  describe('takeoffPanelClosed', () => {
    it('should set the the isTakeoffPanelOpen to true', () => {
      const state = {
        isTakeoffPanelOpen: true,
      } as SharedTakeoffState;

      const result = sharedTakeoffReducer(state, takeoffPanelClosed());

      expect(result.isTakeoffPanelOpen).toEqual(false);
    });
  });

  describe('cancelTakeoff', () => {
    it('should set the the isTakeoffPanelOpen to true', () => {
      const state = {
        isTakeoffPanelOpen: true,
      } as SharedTakeoffState;

      const result = sharedTakeoffReducer(state, cancelTakeoff());

      expect(result.isTakeoffPanelOpen).toEqual(false);
    });
  });

  describe('endTakeoff', () => {
    it('should set the the isTakeoffPanelOpen to true', () => {
      const state = {
        isTakeoffPanelOpen: true,
      } as SharedTakeoffState;

      const result = sharedTakeoffReducer(state, endTakeoff());

      expect(result.isTakeoffPanelOpen).toEqual(false);
    });
  });
});
