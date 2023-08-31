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
      state.updatedItemType = QuantityTakeoffItemType.manual;
      const result = quantityTakeoffManagerReducer(state, quantityTakeoffManagerAction.clearItemType());

      expect(result.updatedItemType).toBeUndefined;
    });
  });

  describe('itemTypeUpdated', () => {
    it('should update item type', () => {
      const value = QuantityTakeoffItemType.manual;
      const result = quantityTakeoffManagerReducer(state, quantityTakeoffManagerAction.itemTypeUpdated({ value }));

      expect(result.updatedItemType).toEqual(value);
    });
  });

  describe('quantityTakeoffItemHeightUpdated', () => {
    it('should update height', () => {
      const row = { id: '1', itemDescription: 'item', itemType: QuantityTakeoffItemType.manual } as QuantityTakeoffItem;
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
      const result = quantityTakeoffManagerReducer(state, quantityTakeoffManagerAction.itemDeleteSuccess());

      expect(result.isTakeoffItemDeleted).toBeTruthy();
    });

    it('should set isTakeoffItemDeleted false', () => {
      state.isTakeoffItemDeleted = true;
      const result = quantityTakeoffManagerReducer(state, quantityTakeoffManagerAction.itemDeleteFailed());

      expect(result.isTakeoffItemDeleted).toBeFalsy();
    });
  });

  describe('generateDefaultView', () => {
    it('should generate default view', () => {
      const view = { id: 'view-id', name: 'view-name' };
      state.gridViews = [];
      state.selectedView = view;
      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.generateDefaultView({ gridState: view })
      );

      expect(result.gridViews).toEqual([view]);
    });

    it('should generate default view with grid state', () => {
      const view = { id: 'view-id', name: 'view-name' };
      state.gridViews = [view];
      state.selectedView = view;
      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.generateDefaultView({ gridState: {selectedRowKeys: []} })
      );

      expect(result.gridViews).toEqual([{ id: 'view-id', name: 'view-name', gridConfig: {selectedRowKeys: []} }]);
      expect(result.selectedView).toEqual({ id: 'view-id', name: 'view-name', gridConfig: {selectedRowKeys: []} } as any);

    });
  });

  describe('setSelectedView', () => {
    it('should set selected view', () => {
      const view = { id: 'view-id', name: 'view-name' };
      const result = quantityTakeoffManagerReducer(state, quantityTakeoffManagerAction.setSelectedView({ view }));

      expect(result.selectedView).toBe(view);
    });
  });
});
