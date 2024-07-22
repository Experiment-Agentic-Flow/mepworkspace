import {
  QuantityTakeoffManagerState,
  initialTakeoffManagerState,
  quantityTakeoffManagerReducer,
} from './quantity-takeoff-manager.reducer';
import cloneDeep from 'lodash/cloneDeep';
import * as quantityTakeoffManagerAction from './quantity-takeoff-manager.actions';
import { QuantityTakeoffItem, QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';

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
      state.updatedItemType = QuantityTakeoffItemType.other;
      const result = quantityTakeoffManagerReducer(state, quantityTakeoffManagerAction.clearItemType());

      expect(result.updatedItemType).toBeUndefined;
    });
  });

  describe('itemTypeUpdated', () => {
    it('should update item type', () => {
      const value = QuantityTakeoffItemType.other;
      const result = quantityTakeoffManagerReducer(state, quantityTakeoffManagerAction.itemTypeUpdated({ value }));

      expect(result.updatedItemType).toEqual(value);
    });
  });

  describe('quantityTakeoffItemHeightUpdated', () => {
    it('should update height', () => {
      const row = { id: '1', itemDescription: 'item', itemType: QuantityTakeoffItemType.other } as QuantityTakeoffItem;
      const result = quantityTakeoffManagerReducer(state, quantityTakeoffManagerAction.rowSelected({ value: row }));

      expect(result.selectedRowTakeoffItem).toEqual(row);
    });
  });

  describe('loadTakeoffManager', () => {
    it('should set isTakeoffManagerLoaded false on loading', () => {
      state.isTakeoffManagerLoaded = true;
      const result = quantityTakeoffManagerReducer(state, quantityTakeoffManagerAction.loadTakeoffManager());

      expect(result.isTakeoffManagerLoaded).toBeFalsy();
    });
  });

  describe('takeoffManagerLoadedSuccess', () => {
    it('should set isTakeoffManagerLoaded true', () => {
      state.isTakeoffManagerLoaded = false;
      const result = quantityTakeoffManagerReducer(state, quantityTakeoffManagerAction.takeoffManagerLoadedSuccess());

      expect(result.isTakeoffManagerLoaded).toBeTruthy();
    });
  });

  describe('resetIsTakeoffManagerLoaded', () => {
    it('should set isTakeoffManagerLoaded false', () => {
      state.isTakeoffManagerLoaded = true;
      state.isTakeoffItemDeleted = true;
      const result = quantityTakeoffManagerReducer(state, quantityTakeoffManagerAction.resetIsTakeoffManagerLoaded());

      expect(result.isTakeoffManagerLoaded).toBeFalsy();
      expect(result.isTakeoffItemDeleted).toBeFalsy();
    });
  });

  describe('itemDelete', () => {
    it('should set isTakeoffItemDeleted true', () => {
      state.isTakeoffItemDeleted = false;
      const annotationtakeoffids = ['item1', 'item2'];
      const result = quantityTakeoffManagerReducer(state, quantityTakeoffManagerAction.itemDeleteSuccess({annotationtakeoffids}));

      expect(result.isTakeoffItemDeleted).toBeTruthy();
    });

    it('should set isTakeoffItemDeleted false', () => {
      state.isTakeoffItemDeleted = true;
      const result = quantityTakeoffManagerReducer(state, quantityTakeoffManagerAction.itemDeleteFailed());

      expect(result.isTakeoffItemDeleted).toBeFalsy();
    });
  });

  describe('setCurrentGridState', () => {
    it('should set current grid state', () => {
      const gridState = { selectedRowKeys: [] };
      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.setCurrentGridState({ gridState })
      );

      expect(result.currentGridState).toEqual(gridState);
    });
  });

  describe('setGridEdited', () => {
    it('should set grid edited', () => {
      const edited = true;
      const result = quantityTakeoffManagerReducer(state, quantityTakeoffManagerAction.setGridEdited({ edited }));

      expect(result.isGridEdited).toBe(edited);
    });
  });
});
