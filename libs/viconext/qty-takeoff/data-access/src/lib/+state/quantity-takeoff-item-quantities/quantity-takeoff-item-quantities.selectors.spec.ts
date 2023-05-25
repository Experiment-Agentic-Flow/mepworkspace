import { QUANTITY_TAKEOFF_FEATURE_KEY, QuantityTakeoffIdState, QuantityTakeoffPartialState, QuantityTakeoffState, getQuantityTakeoffState } from '../quantity-takeoff.reducer';
import * as TakeoffItemQuantitiesQuery from './quantity-takeoff-item-quantities.selectors';
import cloneDeep from 'lodash/cloneDeep';
import { QuantityTakeoffItemQuantitiesState, initialQuantitiesState } from './quantity-takeoff-item-quantities.reducer';
import { QuantityTakeoffItemDetails } from '@hcworkspace/viconext/qty-takeoff/model';

describe('Takeoff Labor Selectors', () => {
  let storeState: QuantityTakeoffPartialState;
  let quantityTakeoffItemQuantitiesState: QuantityTakeoffItemQuantitiesState;

  beforeEach(() => {
    quantityTakeoffItemQuantitiesState = cloneDeep(initialQuantitiesState);
    storeState = {
      [QUANTITY_TAKEOFF_FEATURE_KEY]: { quantityTakeoffItemQuantities: quantityTakeoffItemQuantitiesState } as QuantityTakeoffState,
    };
  });

  describe('getQuantityTakeoffItemQuantitiesState', () => {
    it('should return the takeoff quantity state', () => {
        quantityTakeoffItemQuantitiesState.count = 1;
        quantityTakeoffItemQuantitiesState.elementSurfaceArea = 2;
        quantityTakeoffItemQuantitiesState.height = 3;
        quantityTakeoffItemQuantitiesState.perimeter = 3;
        quantityTakeoffItemQuantitiesState.width = 4;


      const result = TakeoffItemQuantitiesQuery.getQuantityTakeoffItemQuantitiesState(storeState);

      expect(result).toEqual(quantityTakeoffItemQuantitiesState);
    });
  });

  describe('getQuantityTakeoffItemQuantities', () => {
    it('should return the takeoff quantities from state', () => {
        quantityTakeoffItemQuantitiesState.count = 1;
        quantityTakeoffItemQuantitiesState.elementSurfaceArea = 2;
        quantityTakeoffItemQuantitiesState.height = 3;
        quantityTakeoffItemQuantitiesState.perimeter = 3;
        quantityTakeoffItemQuantitiesState.width = 4;


      const result = TakeoffItemQuantitiesQuery.getQuantityTakeoffItemQuantities(storeState);

      expect(result).toEqual(quantityTakeoffItemQuantitiesState);
    });
  });
 
  describe('getItemQuantitiesCount', () => {
    it('should return the takeoff quantity count from state', () => {
        quantityTakeoffItemQuantitiesState.count = 1;
        quantityTakeoffItemQuantitiesState.elementSurfaceArea = 2;
        quantityTakeoffItemQuantitiesState.height = 3;
        quantityTakeoffItemQuantitiesState.perimeter = 3;
        quantityTakeoffItemQuantitiesState.width = 4;


      const result = TakeoffItemQuantitiesQuery.getItemQuantitiesCount(storeState);

      expect(result).toEqual(quantityTakeoffItemQuantitiesState.count);
    });
  });
 
  describe('getItemQuantitiesElementSurfaceArea', () => {
    it('should return the takeoff quantity element surface area from state', () => {
        quantityTakeoffItemQuantitiesState.count = 1;
        quantityTakeoffItemQuantitiesState.elementSurfaceArea = 2;
        quantityTakeoffItemQuantitiesState.height = 3;
        quantityTakeoffItemQuantitiesState.perimeter = 3;
        quantityTakeoffItemQuantitiesState.width = 4;


      const result = TakeoffItemQuantitiesQuery.getItemQuantitiesElementSurfaceArea(storeState);

      expect(result).toEqual(quantityTakeoffItemQuantitiesState.elementSurfaceArea);
    });
  });

  describe('getItemQuantitiesHeight', () => {
    it('should return the takeoff quantity height from state', () => {
        quantityTakeoffItemQuantitiesState.count = 1;
        quantityTakeoffItemQuantitiesState.elementSurfaceArea = 2;
        quantityTakeoffItemQuantitiesState.height = 3;
        quantityTakeoffItemQuantitiesState.perimeter = 3;
        quantityTakeoffItemQuantitiesState.width = 4;


      const result = TakeoffItemQuantitiesQuery.getItemQuantitiesHeight(storeState);

      expect(result).toEqual(quantityTakeoffItemQuantitiesState.height);
    });
  });

  describe('getItemQuantitiesPerimeter', () => {
    it('should return the takeoff quantity perimeter from state', () => {
        quantityTakeoffItemQuantitiesState.count = 1;
        quantityTakeoffItemQuantitiesState.elementSurfaceArea = 2;
        quantityTakeoffItemQuantitiesState.height = 3;
        quantityTakeoffItemQuantitiesState.perimeter = 3;
        quantityTakeoffItemQuantitiesState.width = 4;


      const result = TakeoffItemQuantitiesQuery.getItemQuantitiesPerimeter(storeState);

      expect(result).toEqual(quantityTakeoffItemQuantitiesState.perimeter);
    });
  });

  describe('getItemQuantitiesWidth', () => {
    it('should return the takeoff quantity width from state', () => {
        quantityTakeoffItemQuantitiesState.count = 1;
        quantityTakeoffItemQuantitiesState.elementSurfaceArea = 2;
        quantityTakeoffItemQuantitiesState.height = 3;
        quantityTakeoffItemQuantitiesState.perimeter = 3;
        quantityTakeoffItemQuantitiesState.width = 4;


      const result = TakeoffItemQuantitiesQuery.getItemQuantitiesWidth(storeState);

      expect(result).toEqual(quantityTakeoffItemQuantitiesState.width);
    });
  });
});
