import {
  QuantityTakeoffItemDetailsState,
  initialDetailState,
  quantityTakeoffItemDetailReducer,
} from './quantity-takeoff-item-detail.reducer';
import cloneDeep from 'lodash/cloneDeep';
import * as quantityTakeoffItemDetailAction from './quantity-takeoff-item-detail.actions';
import { QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';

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

  describe('quantityTakeoffItemDescriptionUpdated', () => {
    it('should zero the price total', () => {
      const description = 'new Description';
      const result = quantityTakeoffItemDetailReducer(
        state,
        quantityTakeoffItemDetailAction.quantityTakeoffItemDescriptionUpdated({ value: description })
      );

      expect(result.itemDescription).toEqual(description);
    });
  });

  describe('quantityTakeoffItemTypeUpdated', () => {
    it('should zero the price total', () => {
      const itemType = QuantityTakeoffItemType.other;
      const result = quantityTakeoffItemDetailReducer(
        state,
        quantityTakeoffItemDetailAction.quantityTakeoffItemTypeUpdated({ value: QuantityTakeoffItemType.other })
      );

      expect(result.itemType).toEqual(itemType);
    });
  });

  it('should clear item details', () => {
    const result = quantityTakeoffItemDetailReducer(state, quantityTakeoffItemDetailAction.clearItemDetails());

    expect(result).toEqual(initialDetailState);
  });

  describe('quantityTakeoffItemFileIdsUpdate', () => {
    it('should update referenceId and jobModelId', () => {
      const referenceId = 'referenceId';
      const jobModelId = 'jobModelId';
      const result = quantityTakeoffItemDetailReducer(
        state,
        quantityTakeoffItemDetailAction.updateQuantityTakeoffItemFileIds({ referenceId, jobModelId })
      );

      expect(result.referenceId).toEqual(referenceId);
      expect(result.jobModelId).toEqual(jobModelId);
    });
  });

  describe('existingTakeoffParentId', () => {
    it('should update parentId', () => {
      const parentId = 'parentId';
      const result = quantityTakeoffItemDetailReducer(
        state,
        quantityTakeoffItemDetailAction.updateParentId({ parentId })
      );

      expect(result.parentId).toEqual(parentId);
    });
  });
});
