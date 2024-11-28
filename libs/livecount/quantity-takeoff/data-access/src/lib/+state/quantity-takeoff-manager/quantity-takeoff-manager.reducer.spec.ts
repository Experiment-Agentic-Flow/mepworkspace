import {
  QuantityTakeoffManagerState,
  initialTakeoffManagerState,
  quantityTakeoffManagerReducer,
} from './quantity-takeoff-manager.reducer';
import { cloneDeep } from 'lodash';
import * as quantityTakeoffManagerAction from './quantity-takeoff-manager.actions';
import {
  ColumnOptions,
  QuantityTakeoffItem,
  QuantityTakeoffItemType,
  RestoreTakeoffQuantity,
} from '@hcworkspace/livecount/quantity-takeoff/model';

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
      const result = quantityTakeoffManagerReducer(state, quantityTakeoffManagerAction.clearUpdatedItemType());

      expect(result.updatedItemType).toBeUndefined;
    });
  });

  describe('setUpdatedItemType', () => {
    it('should set updated item type', () => {
      const value = QuantityTakeoffItemType.other;
      const result = quantityTakeoffManagerReducer(state, quantityTakeoffManagerAction.setUpdatedItemType({ value }));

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
      const result = quantityTakeoffManagerReducer(state, quantityTakeoffManagerAction.resetIsTakeoffManagerLoaded());

      expect(result.isTakeoffManagerLoaded).toBeFalsy();
      expect(result.quantityTakeoffIdsForDeletion).toBeUndefined();
    });
  });

  describe('itemDelete', () => {
    it('should set isTakeoffItemDeleted true', () => {
      const quantityTakeoffIds = ['item1', 'item2'];
      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.itemDeleteSuccess({ quantityTakeoffIds: quantityTakeoffIds })
      );

      expect(result.quantityTakeoffIdsForDeletion).toEqual(quantityTakeoffIds);
    });

    it('should set isTakeoffItemDeleted false', () => {
      const result = quantityTakeoffManagerReducer(state, quantityTakeoffManagerAction.itemDeleteFailed());

      expect(result.quantityTakeoffIdsForDeletion).toBeUndefined();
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

  describe('set3DObjectsToHighlight', () => {
    it('should set 3D objects to highlight', () => {
      const value = [1, 2, 3];
      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.set3DObjectsToHighlight({ value })
      );

      expect(result.objects3DToBeHighlighted).toEqual(value);
    });
  });

  describe('clear3DObjectsToHighlight', () => {
    it('should clear 3D objects to highlight', () => {
      const result = quantityTakeoffManagerReducer(state, quantityTakeoffManagerAction.clear3DObjectsToHighlight());

      expect(result.objects3DToBeHighlighted).toBeUndefined();
    });
  });

  describe('restoreQuantity', () => {
    it('should restore quantity', () => {
      const restoreRequest: RestoreTakeoffQuantity = { id: '1', fieldName: 'count', updatedQtyValue: '10' };
      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.restoreQuantity({ restoreRequest })
      );

      expect(result.isQuantityRestored).toBeUndefined();
    });
  });

  describe('restoreQuantitySuccess', () => {
    it('should restore quantity success', () => {
      const restoreStatus = true;
      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.restoreQuantitySuccess({ restoreStatus })
      );
      expect(result.isQuantityRestored).toBe(restoreStatus);
    });
  });

  describe('loadColumnOptions', () => {
    it('should set columnOptions as undefined', () => {
      const state = { columnOptions: [] };
      const action = quantityTakeoffManagerAction.loadColumnOptions({ estimateId: 'estimateId' });
      const result: QuantityTakeoffManagerState = quantityTakeoffManagerReducer(<any>state, action);
      expect(result.columnOptions).toBeUndefined();
    });
    it('should set columnOptions', () => {
      const state = { columnOptions: [] };
      const columnOptions: ColumnOptions = {
        defaultVisibleColumns: ['column1'],
        jobModelProperties: ['property1'],
        itemTypes: ['door'],
      };
      const action = quantityTakeoffManagerAction.columnOptionsLoaded({ columnOptions });
      const result: QuantityTakeoffManagerState = quantityTakeoffManagerReducer(<any>state, action);
      expect(result.columnOptions).toBe(columnOptions);
    });
  });

  describe('drawingSelection', () => {
    it('should set drawing selected', () => {
      const drawingSelected = true;
      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.setDrawingSelected({ drawingSelected })
      );
      expect(result.isDrawingSelected).toBe(drawingSelected);
    });
    it('should clear drawing selected', () => {
      const result = quantityTakeoffManagerReducer(state, quantityTakeoffManagerAction.clearDrawingSelected());
      expect(result.isDrawingSelected).toBeFalse();
    });
  });

  describe('setQuantityTakeoffIdsForDeletion', () => {
    it('should set quantityTakeoffIdsForDeletion', () => {
      const quantityTakeoffIds = ['1', '2'];

      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.setQuantityTakeoffIdsForDeletion({ quantityTakeoffIds: quantityTakeoffIds })
      );
      
      expect(result.quantityTakeoffIdsForDeletion).toEqual(quantityTakeoffIds);
    });
  });

  describe('resetQuantityTakeoffIdsAndIsTakeoffItemDeleted', () => {
    it('should reset quantityTakeoffIdsForDeletion and isTakeoffItemDeleted', () => {
      state.quantityTakeoffIdsForDeletion = ['1', '2'];
      state.isTakeoffItemDeleted = true;
      const result = quantityTakeoffManagerReducer(state, quantityTakeoffManagerAction.resetQuantityTakeoffIdsAndIsTakeoffItemDeleted());
      expect(result.quantityTakeoffIdsForDeletion).toBeUndefined();
      expect(result.isTakeoffItemDeleted).toBeUndefined();
    });
  });
});
