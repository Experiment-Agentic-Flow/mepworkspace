import { estimateItemsReducer, initialEstimateItemsState } from "./estimate-items.reducer";
import { EstimateItemsState } from "./estimate-items-state.interface";
import { EstimateItemsSelected, SelectEstimateItemsError, ClearEstimateItemsState, SelectEstimateItem } from "./estimate-items.actions";
import { EstimateItemModel } from "@hcworkspace/ecui/shared/estimates/model";

describe('EstimateItems Reducer', () => {
  const createEstimateItem = (
    id: string,
    estimateId: string = '',
    description: string = '',
    takeoffId: string = '',
    childItems: EstimateItemModel[] = [],
    passesByNumber = {}
  ): EstimateItemModel => ({
    id,
    estimateId,
    description,
    takeoffId,
    childItems,
    passesByNumber
  });

  describe('estimateItemsReducer', () => {
    describe('when action is unknown', () => {
      it('should return the previous state when the action is unknown', () => {
        const action = {} as any;
        const result = estimateItemsReducer(undefined, action);
        expect(result).toBe(initialEstimateItemsState);
      });
    });

    describe('general', () => {
      it('should update selected estimate items, error state, and cleared state when matching actions are dispatched', () => {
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
    });

    describe('SelectEstimateItem', () => {
      it('should update the selected estimate item when a payload is provided', () => {
        const estimateItem = { id: '1', takeoffUnit: 'sqft' };
        const selectedEstimateItemAction = new SelectEstimateItem(<any>estimateItem);
        const selectedEstimateItemResult: EstimateItemsState = estimateItemsReducer(
          initialEstimateItemsState,
          selectedEstimateItemAction
        );

        expect(selectedEstimateItemResult.selectedEstimateItem).toEqual(<any>estimateItem);
      });
    });
  });
});
