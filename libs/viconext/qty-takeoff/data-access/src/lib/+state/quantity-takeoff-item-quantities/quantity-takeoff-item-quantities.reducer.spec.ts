import {
  QuantityTakeoffItemQuantitiesState,
  initialQuantitiesState,
  quantityTakeoffItemQuantitiesReducer,
} from './quantity-takeoff-item-quantities.reducer';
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

  describe('quantityTakeoffItemCountUpdated', () => {
    it('should update count', () => {
      const value = 1;
      const result = quantityTakeoffItemQuantitiesReducer(
        state,
        quantityTakeoffItemQuantitiesAction.quantityTakeoffItemCountUpdated({ value: { value } })
      );

      expect(result.count).toEqual({ value });
    });
  });

  describe('quantityTakeoffItemElementSurfaceAreaUpdated', () => {
    it('should update elementSurfaceArea', () => {
      const value = 1;
      const result = quantityTakeoffItemQuantitiesReducer(
        state,
        quantityTakeoffItemQuantitiesAction.quantityTakeoffItemElementSurfaceAreaUpdated({ value: { value } })
      );

      expect(result.elementSurfaceArea).toEqual({ value });
    });
  });

  describe('quantityTakeoffItemHeightUpdated', () => {
    it('should update height', () => {
      const value = 1;
      const result = quantityTakeoffItemQuantitiesReducer(
        state,
        quantityTakeoffItemQuantitiesAction.quantityTakeoffItemHeightUpdated({ value: { value } })
      );

      expect(result.height).toEqual({ value });
    });
  });

  describe('quantityTakeoffItemPerimeterUpdated', () => {
    it('should update perimeter', () => {
      const value = 1;
      const result = quantityTakeoffItemQuantitiesReducer(
        state,
        quantityTakeoffItemQuantitiesAction.quantityTakeoffItemPerimeterUpdated({ value: { value } })
      );

      expect(result.perimeter).toEqual({ value });
    });
  });

  describe('quantityTakeoffItemWidthUpdated', () => {
    it('should update width', () => {
      const value = 1;
      const result = quantityTakeoffItemQuantitiesReducer(
        state,
        quantityTakeoffItemQuantitiesAction.quantityTakeoffItemWidthUpdated({ value: { value } })
      );

      expect(result.width).toEqual({ value });
    });
  });

  describe('clearState', () => {
    it('shouldclear state on item type change', () => {
      const result = quantityTakeoffItemQuantitiesReducer(state, quantityTakeoffItemQuantitiesAction.clearState());
      expect(result).toEqual(initialQuantitiesState);
    });
  });
});
