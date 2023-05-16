import * as QuantityTakeoffAction from '../quantity-takeoff.actions';
import { QuantityTakeoffItemDetailsState, initialDetailState, quantityTakeoffItemDetailReducer } from './quantity-takeoff-item-detail.reducer';
import cloneDeep from 'lodash/cloneDeep';

describe('QunatityTakeoffItemDetailReducer', () => {
  let state: QuantityTakeoffItemDetailsState;

  beforeEach(() => {
    state = cloneDeep(initialDetailState);
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;

      const result = quantityTakeoffItemDetailReducer(state, action);
      expect(result).toBe(state);
    });
  });

});
