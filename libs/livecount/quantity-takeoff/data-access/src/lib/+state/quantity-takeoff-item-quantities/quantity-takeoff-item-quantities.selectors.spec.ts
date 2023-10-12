import { QuantityAnnotationType } from '@hcworkspace/livecount/quantity-takeoff/model';
import cloneDeep from 'lodash/cloneDeep';
import {
  QUANTITY_TAKEOFF_FEATURE_KEY,
  QuantityTakeoffPartialState,
  QuantityTakeoffState,
} from '../quantity-takeoff.reducer';
import { QuantityTakeoffItemQuantitiesState, initialQuantitiesState } from './quantity-takeoff-item-quantities.reducer';
import * as TakeoffItemQuantitiesQuery from './quantity-takeoff-item-quantities.selectors';

describe('Takeoff Labor Selectors', () => {
  let storeState: QuantityTakeoffPartialState;
  let quantityTakeoffItemQuantitiesState: QuantityTakeoffItemQuantitiesState;

  beforeEach(() => {
    quantityTakeoffItemQuantitiesState = cloneDeep(initialQuantitiesState);
    storeState = {
      [QUANTITY_TAKEOFF_FEATURE_KEY]: {
        quantityTakeoffItemQuantities: quantityTakeoffItemQuantitiesState,
      } as QuantityTakeoffState,
    };
  });

  describe('getQuantityTakeoffItemQuantitiesState', () => {
    it('should return the takeoff quantity state', () => {
      quantityTakeoffItemQuantitiesState.count = { quantityTakeoffId: '1', value: 1 };
      quantityTakeoffItemQuantitiesState.elementSurfaceArea = { quantityTakeoffId: '1', value: 2 };
      quantityTakeoffItemQuantitiesState.height = { quantityTakeoffId: '1', value: 3 };
      quantityTakeoffItemQuantitiesState.perimeter = { quantityTakeoffId: '1', value: 3 };
      quantityTakeoffItemQuantitiesState.width = { quantityTakeoffId: '1', value: 4 };

      const result = TakeoffItemQuantitiesQuery.getQuantityTakeoffItemQuantitiesState(storeState);

      expect(result).toEqual(quantityTakeoffItemQuantitiesState);
    });
  });

  describe('getQuantityTakeoffItemQuantities', () => {
    it('should return the takeoff quantities from state', () => {
      quantityTakeoffItemQuantitiesState.count = { quantityTakeoffId: '1', value: 1 };
      quantityTakeoffItemQuantitiesState.elementSurfaceArea = { quantityTakeoffId: '1', value: 2 };
      quantityTakeoffItemQuantitiesState.height = { quantityTakeoffId: '1', value: 3 };
      quantityTakeoffItemQuantitiesState.perimeter = { quantityTakeoffId: '1', value: 3 };
      quantityTakeoffItemQuantitiesState.width = { quantityTakeoffId: '1', value: 4 };

      const result = TakeoffItemQuantitiesQuery.getQuantityTakeoffItemQuantities(storeState);

      expect(result).toEqual(quantityTakeoffItemQuantitiesState);
    });
  });

  describe('getItemQuantitiesCount', () => {
    it('should return the takeoff quantity count from state', () => {
      quantityTakeoffItemQuantitiesState.count = { quantityTakeoffId: '1', value: 1 };
      quantityTakeoffItemQuantitiesState.elementSurfaceArea = { quantityTakeoffId: '1', value: 2 };
      quantityTakeoffItemQuantitiesState.height = { quantityTakeoffId: '1', value: 3 };
      quantityTakeoffItemQuantitiesState.perimeter = { quantityTakeoffId: '1', value: 3 };
      quantityTakeoffItemQuantitiesState.width = { quantityTakeoffId: '1', value: 4 };

      const result = TakeoffItemQuantitiesQuery.getItemQuantitiesCount(storeState);

      expect(result).toEqual(quantityTakeoffItemQuantitiesState.count);
    });
  });

  describe('getItemQuantitiesElementSurfaceArea', () => {
    it('should return the takeoff quantity element surface area from state', () => {
      quantityTakeoffItemQuantitiesState.count = { quantityTakeoffId: '1', value: 1 };
      quantityTakeoffItemQuantitiesState.elementSurfaceArea = { quantityTakeoffId: '1', value: 2 };
      quantityTakeoffItemQuantitiesState.height = { quantityTakeoffId: '1', value: 3 };
      quantityTakeoffItemQuantitiesState.perimeter = { quantityTakeoffId: '1', value: 3 };
      quantityTakeoffItemQuantitiesState.width = { quantityTakeoffId: '1', value: 4 };

      const result = TakeoffItemQuantitiesQuery.getItemQuantitiesElementSurfaceArea(storeState);

      expect(result).toEqual(quantityTakeoffItemQuantitiesState.elementSurfaceArea);
    });
  });

  describe('getItemQuantitiesHeight', () => {
    it('should return the takeoff quantity height from state', () => {
      quantityTakeoffItemQuantitiesState.count = { quantityTakeoffId: '1', value: 1 };
      quantityTakeoffItemQuantitiesState.elementSurfaceArea = { quantityTakeoffId: '1', value: 2 };
      quantityTakeoffItemQuantitiesState.height = { quantityTakeoffId: '1', value: 3 };
      quantityTakeoffItemQuantitiesState.perimeter = { quantityTakeoffId: '1', value: 3 };
      quantityTakeoffItemQuantitiesState.width = { quantityTakeoffId: '1', value: 4 };

      const result = TakeoffItemQuantitiesQuery.getItemQuantitiesHeight(storeState);

      expect(result).toEqual(quantityTakeoffItemQuantitiesState.height);
    });
  });

  describe('getItemQuantitiesPerimeter', () => {
    it('should return the takeoff quantity perimeter from state', () => {
      quantityTakeoffItemQuantitiesState.count = { quantityTakeoffId: '1', value: 1 };
      quantityTakeoffItemQuantitiesState.elementSurfaceArea = { quantityTakeoffId: '1', value: 2 };
      quantityTakeoffItemQuantitiesState.height = { quantityTakeoffId: '1', value: 3 };
      quantityTakeoffItemQuantitiesState.perimeter = { quantityTakeoffId: '1', value: 3 };
      quantityTakeoffItemQuantitiesState.width = { quantityTakeoffId: '1', value: 4 };

      const result = TakeoffItemQuantitiesQuery.getItemQuantitiesPerimeter(storeState);

      expect(result).toEqual(quantityTakeoffItemQuantitiesState.perimeter);
    });
  });

  describe('getItemQuantitiesWidth', () => {
    it('should return the takeoff quantity width from state', () => {
      quantityTakeoffItemQuantitiesState.count = { quantityTakeoffId: '1', value: 1 };
      quantityTakeoffItemQuantitiesState.elementSurfaceArea = { quantityTakeoffId: '1', value: 2 };
      quantityTakeoffItemQuantitiesState.height = { quantityTakeoffId: '1', value: 3 };
      quantityTakeoffItemQuantitiesState.perimeter = { quantityTakeoffId: '1', value: 3 };
      quantityTakeoffItemQuantitiesState.width = { quantityTakeoffId: '1', value: 4 };

      const result = TakeoffItemQuantitiesQuery.getItemQuantitiesWidth(storeState);

      expect(result).toEqual(quantityTakeoffItemQuantitiesState.width);
    });
  });

  describe('getActiveQuantity', () => {
    it('should return the active quantity', () => {
      const quantity = { name: 'count', annotationType: QuantityAnnotationType.count };
      quantityTakeoffItemQuantitiesState.activeQuantity = quantity;

      const result = TakeoffItemQuantitiesQuery.getActiveQuantity(storeState);

      expect(result).toEqual(quantity);
    });
  });

  describe('getInActiveQuantityName', () => {
    it('should return the inactive quantity name', () => {
      const quantity = { name: 'count', annotationType: QuantityAnnotationType.count };
      quantityTakeoffItemQuantitiesState.inActiveQuantityName = quantity.name;

      const result = TakeoffItemQuantitiesQuery.getInActiveQuantityName(storeState);

      expect(result).toEqual(quantity.name);
    });
  });
});
