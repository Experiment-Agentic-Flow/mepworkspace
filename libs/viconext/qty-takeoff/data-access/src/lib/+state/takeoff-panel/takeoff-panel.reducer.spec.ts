import cloneDeep from 'lodash/cloneDeep';
import * as TakeoffAction from '../takeoff.actions';
import * as TakeoffPanelAction from './takeoff-panel.actions';
import { TakeoffPanelState, initialPanelState, takeoffPanelReducer } from './takeoff-panel.reducer';

describe('TakeoffPanelReducer', () => {
  let state: TakeoffPanelState;

  beforeEach(() => {
    state = cloneDeep(initialPanelState);
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;

      const result = takeoffPanelReducer(state, action);

      expect(result).toBe(state);
    });
  });

  describe('takeoffPanelCancelled', () => {
    it('should reset the panel state', () => {
      state.isTakeoffPanelBusy = true;
      state.isTakeoffPanelOpen = true;

      const result = takeoffPanelReducer(state, TakeoffPanelAction.takeoffPanelCancelled());

      expect(result.isTakeoffPanelBusy).toBeFalse();
      expect(result.isTakeoffPanelOpen).toBeFalse();
    });
  });
});
