import { QuantityAnnotationType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { cloneDeep } from 'lodash';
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

  describe('quantityValueUpdated', () => {
    it('should Update the quantity Value on change', () => {
      const currentState = <any>{
        count: { value: 1, annotationId: '1' },
      };

      const updatedCount = { quantityTakeoffId: '1', value: 123, annotationId: '1' };

      const result = quantityTakeoffItemQuantitiesReducer(
        currentState,
        quantityTakeoffItemQuantitiesAction.quantityValueUpdated({ quantity: 'count', value: updatedCount })
      );

      expect(result.count).toEqual(updatedCount);
    });
  });

  it('should commit annotation group', () => {
    const annotationGroup = <any>{ id: '1', name: 'group 1', annotations: [] };
    const result = quantityTakeoffItemQuantitiesReducer(
      state,
      quantityTakeoffItemQuantitiesAction.commitAnnotationGroup({ annotationGroup })
    );

    expect(result.annotationGroups).toEqual([annotationGroup]);
  });

  it('should clear committed annotation group', () => {
    const currentState = <any>{
      annotationGroups: [{ id: '1', name: 'group 1', annotations: [] }],
    };

    const result = quantityTakeoffItemQuantitiesReducer(
      currentState,
      quantityTakeoffItemQuantitiesAction.clearCommittedAnnotationGroup({ annotationGroupId: '1' })
    );

    expect(result.annotationGroups).toEqual([]);
  });
});
