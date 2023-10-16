import { QuantityAnnotationType } from '@hcworkspace/livecount/quantity-takeoff/model';
import cloneDeep from 'lodash/cloneDeep';
import * as quantityTakeoffItemQuantitiesAction from './quantity-takeoff-item-quantities.actions';
import {
  QuantityTakeoffItemQuantitiesState,
  initialQuantitiesState,
  quantityTakeoffItemQuantitiesReducer,
} from './quantity-takeoff-item-quantities.reducer';

describe('quantityTakeoffItemQuantitiesReducer', () => {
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
        quantityTakeoffItemQuantitiesAction.quantityTakeoffItemCountUpdated({
          value: { quantityTakeoffId: '1', value, annotationId: '123' },
        })
      );

      expect(result.count).toEqual({ quantityTakeoffId: '1', value, annotationId: '123' });
    });
  });

  describe('quantityTakeoffItemElementSurfaceAreaUpdated', () => {
    it('should update elementSurfaceArea', () => {
      const value = 1;
      const result = quantityTakeoffItemQuantitiesReducer(
        state,
        quantityTakeoffItemQuantitiesAction.quantityTakeoffItemElementSurfaceAreaUpdated({
          value: { quantityTakeoffId: '1', value, annotationId: '123' },
        })
      );

      expect(result.elementSurfaceArea).toEqual({ quantityTakeoffId: '1', value, annotationId: '123' });
    });
  });

  describe('quantityTakeoffItemHeightUpdated', () => {
    it('should update height', () => {
      const value = 1;
      const result = quantityTakeoffItemQuantitiesReducer(
        state,
        quantityTakeoffItemQuantitiesAction.quantityTakeoffItemHeightUpdated({
          value: { quantityTakeoffId: '1', value, annotationId: '123' },
        })
      );

      expect(result.height).toEqual({ quantityTakeoffId: '1', value, annotationId: '123' });
    });
  });

  describe('quantityTakeoffItemPerimeterUpdated', () => {
    it('should update perimeter', () => {
      const value = 1;
      const result = quantityTakeoffItemQuantitiesReducer(
        state,
        quantityTakeoffItemQuantitiesAction.quantityTakeoffItemPerimeterUpdated({
          value: { quantityTakeoffId: '1', value, annotationId: '123' },
        })
      );

      expect(result.perimeter).toEqual({ quantityTakeoffId: '1', value, annotationId: '123' });
    });
  });

  describe('quantityTakeoffItemWidthUpdated', () => {
    it('should update width', () => {
      const value = 1;
      const result = quantityTakeoffItemQuantitiesReducer(
        state,
        quantityTakeoffItemQuantitiesAction.quantityTakeoffItemWidthUpdated({
          value: { quantityTakeoffId: '1', value, annotationId: '123' },
        })
      );

      expect(result.width).toEqual({ quantityTakeoffId: '1', value, annotationId: '123' });
    });
  });

  describe('clearState', () => {
    it('shouldclear state on item type change', () => {
      const result = quantityTakeoffItemQuantitiesReducer(state, quantityTakeoffItemQuantitiesAction.clearState());
      expect(result).toEqual(initialQuantitiesState);
    });
  });

  describe('setActiveQuantity', () => {
    it('should set active quantity', () => {
      const quantity = { name: 'count', annotationType: QuantityAnnotationType.count };
      const result = quantityTakeoffItemQuantitiesReducer(
        state,
        quantityTakeoffItemQuantitiesAction.setActiveQuantity({
          quantity: { name: 'count', annotationType: QuantityAnnotationType.count },
        })
      );

      expect(result.activeQuantity).toEqual(quantity);
      expect(result.inActiveQuantityName).toBeUndefined();
    });
  });

  describe('resetQuantityValueByAnnotationId', () => {
    it('should reset quantity value by annotation id', () => {
      const currentState = <any>{
        count: { value: 1, annotationId: '1' },
      };

      const result = quantityTakeoffItemQuantitiesReducer(
        currentState,
        quantityTakeoffItemQuantitiesAction.resetQuantityValueByAnnotationId({ annotationId: '1' })
      );

      expect(result.inActiveQuantityName).toBe('count');
      expect(result.count).toBeUndefined();
    });
  });
});
