import * as QuantityTakeoffAction from '../quantity-takeoff.actions';
import { QuantityTakeoffItemDetailsState, initialDetailState, quantityTakeoffItemDetailReducer } from './quantity-takeoff-item-detail.reducer';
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
      const description = "new Description";
      const result = quantityTakeoffItemDetailReducer(state, quantityTakeoffItemDetailAction.quantityTakeoffItemDescriptionUpdated({ value: description }));

      expect(result.itemDescription).toEqual(description);
    });
  });

  describe('quantityTakeoffItemTypeUpdated', () => {
    it('should zero the price total', () => {
      const itemType = QuantityTakeoffItemType.manual;
      const result = quantityTakeoffItemDetailReducer(state, quantityTakeoffItemDetailAction.quantityTakeoffItemTypeUpdated({ value: QuantityTakeoffItemType.manual }));

      expect(result.itemType).toEqual(itemType);
    });
  });

  describe('setIsItemDescriptionUniqueError', () => {
    it('should zero the price total', () => {
      const result = quantityTakeoffItemDetailReducer(state, quantityTakeoffItemDetailAction.setIsItemDescriptionUniqueError({ isError: true }));

      expect(result.isItemDescriptionUniqueError).toBeTruthy();
    });
  });

  it('should clear item details', () => {
    const result = quantityTakeoffItemDetailReducer(state, quantityTakeoffItemDetailAction.clearItemDetails());

    expect(result).toEqual(initialDetailState);
  });
});
