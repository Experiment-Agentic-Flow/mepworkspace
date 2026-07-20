import { estimateItemsQuery } from './estimate-items.selectors';
import { EstimateError } from '../../models/model';
import { EstimateItemModel } from '@hcworkspace/ecui/shared/estimates/model';

describe('estimateItemsQuery', () => {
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

  const createState = (
    overrides: Partial<{ item: any; error: EstimateError; selectedEstimateItem: EstimateItemModel }> = {}
  ) => ({
    estimateItems: {
      item: [createEstimateItem('1'), createEstimateItem('2')],
      error: undefined as EstimateError,
      selectedEstimateItem: createEstimateItem('21'),
      ...overrides,
    },
  });

  describe('getSelectedEstimateItem', () => {
    it('should return the selected estimate item when the state contains one', () => {
      const state = createState({ selectedEstimateItem: createEstimateItem('21') });
      const result = estimateItemsQuery.getSelectedEstimateItem(state);

      expect(result).toEqual(createEstimateItem('21'));
      expect(result.id).toBe('21');
    });
  });

  describe('getSelectedEstimateItems', () => {
    it('should return all estimate items when the state contains multiple items', () => {
      const item1 = createEstimateItem('1', 'est-1', 'Item One');
      const item2 = createEstimateItem('2', 'est-1', 'Item Two');
      const state = createState({ item: [item1, item2] });
      const result: EstimateItemModel[] = estimateItemsQuery.getSelectedEstimateItems(state);

      expect(result.length).toBe(2);
      expect(result[0]).toEqual(item1);
      expect(result[1]).toEqual(item2);
    });

    it('should return a single estimate item when the state contains one item', () => {
      const singleItem = createEstimateItem('1', 'est-42', 'Single Item');
      const state = createState({ item: singleItem });
      const result: EstimateItemModel = estimateItemsQuery.getSelectedEstimateItems(state);

      expect(result).toEqual(singleItem);
      expect(result.id).toBe('1');
      expect(result.estimateId).toBe('est-42');
      expect(result.description).toBe('Single Item');
    });
  });

  describe('getError', () => {
    it('should return undefined when there is no error in the state', () => {
      const state = createState({ error: undefined });
      const error = estimateItemsQuery.getError(state);

      expect(error).toBeUndefined();
    });

    it('should return the error with type and message when the state contains an error', () => {
      const estimateError = new EstimateError('add', 'error message');
      const state = createState({ error: estimateError });
      const error = estimateItemsQuery.getError(state);

      expect(error).toBeTruthy();
      expect(error instanceof EstimateError).toBe(true);
      expect(error.type).toBe('add');
      expect(error.message).toBe('error message');
      expect(error).toEqual(estimateError);
    });
  });
});
