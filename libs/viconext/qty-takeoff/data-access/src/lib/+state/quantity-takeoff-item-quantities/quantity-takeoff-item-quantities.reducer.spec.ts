import * as QuantityTakeoffAction from '../quantity-takeoff.actions';
import { QuantityTakeoffItemQuantitiesState, initialQuantitiesState, quantityTakeoffItemQuantitiesReducer } from './quantity-takeoff-item-quantities.reducer';
import cloneDeep from 'lodash/cloneDeep';
import * as quantityTakeoffItemQuantitiesAction from './quantity-takeoff-item-quantities.actions';

describe('QunatityTakeoffItemDetailReducer', () => {
  let state: QuantityTakeoffItemQuantitiesState;

  beforeEach(() => {
    state = cloneDeep(initialQuantitiesState);
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;

      const result = quantityTakeoffItemQuantitiesReducer(state, action);
      expect(result).toBe(state);
    });
  });

  
});
