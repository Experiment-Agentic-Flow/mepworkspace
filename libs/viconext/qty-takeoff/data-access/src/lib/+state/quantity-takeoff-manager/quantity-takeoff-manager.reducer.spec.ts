import { QuantityTakeoffManagerState, initialTakeoffManagerState, quantityTakeoffManagerReducer } from './quantity-takeoff-manager.reducer';
import cloneDeep from 'lodash/cloneDeep';
import * as quantityTakeoffManagerAction from './quantity-takeoff-manager.actions';
import { QuantityTakeoffItem } from '@hcworkspace/viconext/qty-takeoff/model';

describe('QunatityTakeoffItemDetailReducer', () => {
  let state: QuantityTakeoffManagerState;

  beforeEach(() => {
    state = cloneDeep(initialTakeoffManagerState);
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;

      const result = quantityTakeoffManagerReducer(state, action);
      expect(result).toBe(state);
    });
  });

  describe('clearItemType', () => {
    it('should clear ItemType', () => {
      state.updatedItemType = 'manual';
      const result = quantityTakeoffManagerReducer(state, quantityTakeoffManagerAction.clearItemType());

      expect(result.updatedItemType).toBeUndefined;
    });
  });

  describe('itemTypeUpdated', () => {
    it('should update item type', () => {
      const value = 'manual';
      const result = quantityTakeoffManagerReducer(state, quantityTakeoffManagerAction.itemTypeUpdated({ value: value }));

      expect(result.updatedItemType).toEqual(value);
    });
  });
  
  describe('quantityTakeoffItemHeightUpdated', () => {
    it('should update height', () => {
      const row = {id: '1', itemDescription: 'item', itemType: 'cable'} as QuantityTakeoffItem;
      const result = quantityTakeoffManagerReducer(state, quantityTakeoffManagerAction.rowSelected({ value: row }));

      expect(result.selectedRowTakeoffItem).toEqual(row);
    });
  });
});
