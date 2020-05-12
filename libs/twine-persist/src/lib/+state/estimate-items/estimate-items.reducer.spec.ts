import { estimateItemsReducer, initialEstimateItemsState, EstimateItemsState } from "./estimate-items.reducer";
import { EstimateItemsSelected, SelectEstimateItemsError, EstimateItemAdded, AddEstimateItemError, ClearEstimateItemsState } from "./estimate-items.actions";
import { MEPAuditViewEstimateItemDto } from "../../estimate-items/models/dto/estimate-item";

describe('EstimateItems Reducer', () => {
  let createEstimateItem = (
    groupId: string,
    groupOrder: number = 0,
    itemId: string = '',
    auditType: string = 'Takeoff',
    primaryPayload: string = '[]',
    secondaryPayload: string = ''
  ): MEPAuditViewEstimateItemDto => ({
    groupId,
    groupOrder,
    itemId,
    auditType,
    primaryPayload,
    secondaryPayload
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;
      const result = estimateItemsReducer(undefined, action);
      expect(result).toBe(initialEstimateItemsState);
    });
  });

  describe('Should check each actions', () => {
    it('should check selected estimate items and error, check clear state', () => {
      const estimateItem = createEstimateItem('PRODUCT-AAA');
      const selectedEstimateItemAction = new EstimateItemsSelected(estimateItem);
      const selectedEstimateItemResult: EstimateItemsState = estimateItemsReducer(initialEstimateItemsState, selectedEstimateItemAction);

      expect(selectedEstimateItemResult.item).toBe(estimateItem);

      const errorAction = new SelectEstimateItemsError({ error: 'error' });
      const errorResult: EstimateItemsState = estimateItemsReducer(selectedEstimateItemResult, errorAction);

      expect(errorResult.error).toBeDefined();
      expect(errorResult.error.type).toBe('select');
      expect(errorResult.error.message).toBe('error');

      const clearAction = new ClearEstimateItemsState();
      const clearResult: EstimateItemsState = estimateItemsReducer(errorResult, clearAction);

      expect(clearResult.error).toBeUndefined();
      expect(clearResult.item).toBeUndefined();
    });

    it('should check added estimate item and error', () => {
      const estimateItem = createEstimateItem('PRODUCT-AAA');
      const addedEstimateItemAction = new EstimateItemAdded(estimateItem);
      const addedEstimateItemResult: EstimateItemsState = estimateItemsReducer(initialEstimateItemsState, addedEstimateItemAction);

      expect(addedEstimateItemResult.item).toBe(estimateItem);

      const errorAction = new AddEstimateItemError({ error: 'error' });
      const errorResult: EstimateItemsState = estimateItemsReducer(addedEstimateItemResult, errorAction);

      expect(errorResult.error).toBeDefined();
      expect(errorResult.error.type).toBe('add');
      expect(errorResult.error.message).toBe('error');

      const clearAction = new ClearEstimateItemsState();
      const clearResult: EstimateItemsState = estimateItemsReducer(errorResult, clearAction);

      expect(clearResult.error).toBeUndefined();
      expect(clearResult.item).toBeUndefined();
    });
  })
});
