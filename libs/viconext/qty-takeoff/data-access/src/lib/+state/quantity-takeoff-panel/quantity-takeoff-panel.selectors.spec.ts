import cloneDeep from 'lodash/cloneDeep';
import { QUANTITY_TAKEOFF_FEATURE_KEY, QuantityTakeoffPartialState } from '../quantity-takeoff.reducer';
import { QuantityTakeoffPanelState, initialPanelState } from './quantity-takeoff-panel.reducer';
import * as QuantityTakeoffPanelQuery from './quantity-takeoff-panel.selectors';

describe('Quantity Takeoff Panel Selectors', () => {
  let storeState: QuantityTakeoffPartialState;
  let panelState: QuantityTakeoffPanelState;
  beforeEach(() => {
    panelState = cloneDeep(initialPanelState);
    storeState = {
      [QUANTITY_TAKEOFF_FEATURE_KEY]: { quantityTakeoffPanel: panelState } as any,
    };
  });

  describe('getIsTakeoffPanelOpen', () => {
    it('should return the current state value', () => {
      panelState.isQuantityTakeoffPanelOpen = true;

      const result = QuantityTakeoffPanelQuery.getIsQuantityTakeoffPanelOpen(storeState);

      expect(result).toEqual(true);
    });
  });

  describe('getTakeoffPanelState', () => {
    it('should return the current state value', () => {

      const result = QuantityTakeoffPanelQuery.getQuantityTakeoffPanelState(storeState);

      expect(result).toEqual(panelState);
    });
  });
});
