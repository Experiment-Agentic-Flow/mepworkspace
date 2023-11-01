import cloneDeep from 'lodash/cloneDeep';
import * as TakeoffAction from '../quantity-takeoff.actions';
import * as TakeoffPanelAction from './quantity-takeoff-panel.actions';
import {
  QuantityTakeoffPanelState,
  initialPanelState,
  quantityTakeoffPanelReducer,
} from './quantity-takeoff-panel.reducer';

describe('QunatityTakeoffPanelReducer', () => {
  let state: QuantityTakeoffPanelState;

  beforeEach(() => {
    state = cloneDeep(initialPanelState);
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;

      const result = quantityTakeoffPanelReducer(state, action);

      expect(result).toBe(state);
    });
  });

  describe('takeoffPanelCancelled', () => {
    it('should cancel the takeoff side panel', () => {
      state.isQuantityTakeoffPanelOpen = true;

      const result = quantityTakeoffPanelReducer(state, TakeoffPanelAction.quantityTakeoffPanelCancelled());

      expect(result.isQuantityTakeoffPanelOpen).toBeFalse();
    });
    it('should commit and cancel the takeoff side panel', () => {
      state.isQuantityTakeoffPanelOpen = true;

      const result = quantityTakeoffPanelReducer(state, TakeoffPanelAction.quantityTakeoffPanelCommitted());

      expect(result.isQuantityTakeoffPanelOpen).toBeFalse();
    });
  });

  describe('takeoffPanelOpened', () => {
    it('should open the takeoff side panel', () => {
      state.isQuantityTakeoffPanelOpen = true;

      const result = quantityTakeoffPanelReducer(state, TakeoffPanelAction.quantityTakeoffPanelOpened());

      expect(result.isQuantityTakeoffPanelOpen).toBeTrue();
    });

    it('should reset the panel state', () => {
      state.isQuantityTakeoffPanelOpen = true;

      const result = quantityTakeoffPanelReducer(state, TakeoffAction.activateQuantityTakeoffPanel());

      expect(result.isQuantityTakeoffPanelOpen).toBeTrue();
    });
  });
});
