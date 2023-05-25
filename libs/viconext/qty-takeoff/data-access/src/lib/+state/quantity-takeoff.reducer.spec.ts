import { QuantityTakeoffState, quantityTakeoffReducer, quantityTakeoffIdReducer } from './quantity-takeoff.reducer';
import { initialPanelState } from './quantity-takeoff-panel/quantity-takeoff-panel.reducer';
import { initialDetailState } from './quantity-takeoff-item-detail/quantity-takeoff-item-detail.reducer';
import * as QuantityTakeoffAction from './quantity-takeoff.actions';
import * as QuantityTakeoffPanelAction from './quantity-takeoff-panel/quantity-takeoff-panel.actions';
import cloneDeep from 'lodash/cloneDeep';
import { initialQuantitiesState } from './quantity-takeoff-item-quantities/quantity-takeoff-item-quantities.reducer';

describe('TakeoffReducer', () => {
  let state: QuantityTakeoffState;

  beforeEach(() => {
    state = cloneDeep({
      id: { value: undefined },
      quantityTakeoffItemDetails: { ...initialDetailState },
      quantityTakeoffPanel: { ...initialPanelState },
      quantityTakeoffItemQuantities: { ...initialQuantitiesState }
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;

      const result = quantityTakeoffReducer(state, action);
      expect(result).toBe(state);
    });
  });

  describe('commitQuantityTakeoff', () => {
    it('should commit the quantity takeoff', () => {
      const result = quantityTakeoffIdReducer(state.id, QuantityTakeoffAction.commitQuantityTakeoff());

      expect(result.value).toBeDefined();
    });
  });

  const generatePopulateState = (state) => {
    const populatedState = cloneDeep(state);
    populatedState.id = { value: 'id' } as any;
    populatedState.quantityTakeoffItemDetails = { itemDescription: 'description', itemType: 'Manual', isItemDescriptionUniqueError: false };
    populatedState.quantityTakeoffPanel = { isQuantityTakeoffPanelOpen: true };

    return populatedState;
  };
});


