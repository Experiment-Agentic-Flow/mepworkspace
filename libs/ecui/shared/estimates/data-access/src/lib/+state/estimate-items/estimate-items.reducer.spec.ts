import { estimateItemsReducer, initialEstimateItemsState } from './estimate-items.reducer';
import { EstimateItemsState } from './estimate-items-state.interface';
import {
  EstimateItemsSelected,
  SelectEstimateItemsError,
  ClearEstimateItemsState,
  SelectEstimateItem,
} from './estimate-items.actions';
import { EstimateItemModel } from '@hcworkspace/ecui/shared/estimates/model';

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
    passesByNumber,
  });

  describe('estimateItemsReducer', () => {
    describe('when action is unknown', () => {
      it('should return the previous state when the action is unknown', () => {
        const action = {} as any;
        const result = estimateItemsReducer(undefined, action);
        expect(result).toBe(initialEstimateItemsState);
      });

      it('should return initial state with undefined item and selectedEstimateItem when no prior state exists', () => {
        const action = {} as any;
        const result = estimateItemsReducer(undefined, action);
        expect(result.item).toBeUndefined();
        expect(result.selectedEstimateItem).toBeUndefined();
        expect(result.error).toBeUndefined();
      });
    });

    describe('EstimateItemsSelected', () => {
      it('should set item from payload when EstimateItemsSelected is dispatched', () => {
        const estimateItem = createEstimateItem('PRODUCT-AAA', 'est-1', 'Wall insulation', 'takeoff-1');
        const action = new EstimateItemsSelected(estimateItem);

        const result: EstimateItemsState = estimateItemsReducer(initialEstimateItemsState, action);

        expect(result.item).toBe(estimateItem);
        expect(result.item.id).toBe('PRODUCT-AAA');
        expect(result.item.estimateId).toBe('est-1');
        expect(result.error).toBeUndefined();
        expect(result.selectedEstimateItem).toBeUndefined();
      });

      it('should preserve existing selectedEstimateItem when EstimateItemsSelected is dispatched', () => {
        const existingSelected = createEstimateItem('existing-item');
        const priorState: EstimateItemsState = {
          ...initialEstimateItemsState,
          selectedEstimateItem: existingSelected,
        };
        const newItem = createEstimateItem('PRODUCT-BBB');
        const action = new EstimateItemsSelected(newItem);

        const result: EstimateItemsState = estimateItemsReducer(priorState, action);

        expect(result.item).toBe(newItem);
        expect(result.selectedEstimateItem).toBe(existingSelected);
      });
    });

    describe('SelectEstimateItemsError', () => {
      it('should set error with type select and message from payload when SelectEstimateItemsError is dispatched', () => {
        const action = new SelectEstimateItemsError({ error: 'Network failure' });

        const result: EstimateItemsState = estimateItemsReducer(initialEstimateItemsState, action);

        expect(result.error).toBeDefined();
        expect(result.error.type).toBe('select');
        expect(result.error.message).toBe('Network failure');
      });

      it('should preserve existing item and selectedEstimateItem when SelectEstimateItemsError is dispatched', () => {
        const existingItem = createEstimateItem('PRODUCT-AAA');
        const existingSelected = createEstimateItem('selected-item');
        const priorState: EstimateItemsState = {
          ...initialEstimateItemsState,
          item: existingItem,
          selectedEstimateItem: existingSelected,
        };
        const action = new SelectEstimateItemsError({ error: 'error' });

        const result: EstimateItemsState = estimateItemsReducer(priorState, action);

        expect(result.item).toBe(existingItem);
        expect(result.selectedEstimateItem).toBe(existingSelected);
        expect(result.error).toBeDefined();
      });
    });

    describe('ClearEstimateItemsState', () => {
      it('should reset state to initial state when ClearEstimateItemsState is dispatched', () => {
        const populatedState: EstimateItemsState = {
          item: createEstimateItem('PRODUCT-AAA'),
          error: { type: 'select', message: 'some error' } as any,
          selectedEstimateItem: createEstimateItem('selected-item'),
        };
        const action = new ClearEstimateItemsState();

        const result: EstimateItemsState = estimateItemsReducer(populatedState, action);

        expect(result.error).toBeUndefined();
        expect(result.item).toBeUndefined();
        expect(result.selectedEstimateItem).toBeUndefined();
      });

      it('should return state equal to initialEstimateItemsState when ClearEstimateItemsState is dispatched', () => {
        const action = new ClearEstimateItemsState();

        const result: EstimateItemsState = estimateItemsReducer(initialEstimateItemsState, action);

        expect(result).toEqual(initialEstimateItemsState);
      });
    });

    describe('SelectEstimateItem', () => {
      it('should update selectedEstimateItem with a shallow copy of payload when SelectEstimateItem is dispatched', () => {
        const estimateItem = createEstimateItem('1', 'est-1', 'Duct work', 'takeoff-2');
        const action = new SelectEstimateItem(estimateItem);

        const result: EstimateItemsState = estimateItemsReducer(initialEstimateItemsState, action);

        expect(result.selectedEstimateItem).toEqual(estimateItem);
        expect(result.selectedEstimateItem).not.toBe(estimateItem);
        expect(result.selectedEstimateItem.id).toBe('1');
        expect(result.selectedEstimateItem.estimateId).toBe('est-1');
        expect(result.selectedEstimateItem.description).toBe('Duct work');
      });

      it('should preserve existing item when SelectEstimateItem is dispatched', () => {
        const existingItem = createEstimateItem('PRODUCT-AAA');
        const priorState: EstimateItemsState = {
          ...initialEstimateItemsState,
          item: existingItem,
        };
        const newSelected = createEstimateItem('selected-item');
        const action = new SelectEstimateItem(newSelected);

        const result: EstimateItemsState = estimateItemsReducer(priorState, action);

        expect(result.item).toBe(existingItem);
        expect(result.selectedEstimateItem).toEqual(newSelected);
      });
    });
  });
});
