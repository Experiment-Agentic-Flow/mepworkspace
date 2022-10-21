import { estimateItemsReducer, initialEstimateItemsState, EstimateItemsState } from "./estimate-items.reducer";
import { EstimateItemsSelected, SelectEstimateItemsError, EstimateItemAdded, AddEstimateItemError, ClearEstimateItemsState, EstimateItemDeleted, DeleteEstimateItemError, SelectEstimateItem } from "./estimate-items.actions";
import { MEPAuditViewEstimateItemDto } from "../../models/dto/estimate-item";

describe('EstimateItems Reducer', () => {
  const createEstimateItem = (
    groupId: string,
    groupOrder: number = 0,
    itemId: string = '',
    auditType: string = 'Takeoff',
    primaryPayload: string = '[]',
    secondaryPayload: string = '',
    payload = null
  ): MEPAuditViewEstimateItemDto => ({
    groupId,
    groupOrder,
    itemId,
    auditType,
    primaryPayload,
    secondaryPayload,
    payload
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
    
    it('should check delete estimate item and error', () => {
      const estimateItem = createEstimateItem('PRODUCT-AAA', 1, '1');
      const data = new MEPAuditViewEstimateItemDto();
      data.itemId = '1';
      const data1 = { itemId: '1', estimateId: '' };     
      const deletedEstimateItemAction = new EstimateItemDeleted(data1);
      const deletedEstimateItemResult: EstimateItemsState = estimateItemsReducer(initialEstimateItemsState, deletedEstimateItemAction);

      expect(deletedEstimateItemResult.deletedEstimateItemId).toBe('1');

      const errorAction = new DeleteEstimateItemError({ error: 'error' });
      const errorResult: EstimateItemsState = estimateItemsReducer(deletedEstimateItemResult, errorAction);

      expect(errorResult.error).toBeDefined();
      expect(errorResult.error.type).toBe('delete');
      expect(errorResult.error.message).toBe('error');
    });

    it('should update the select estimate item state with the latest payload', () => {
      const estimateItem = { id: '1', takeoffUnit: 'sqft' };
      const selectedEstimateItemAction = new SelectEstimateItem(<any>estimateItem);
      const selectedEstimateItemResult: EstimateItemsState = estimateItemsReducer(
        initialEstimateItemsState,
        selectedEstimateItemAction
      );

      expect(selectedEstimateItemResult.selectedEstimateItem).toEqual(<any>estimateItem);
    });
  })
});
