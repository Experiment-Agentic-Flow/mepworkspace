import { BulkEditEntity } from './bulkedit.models';
import { bulkEditAdapter, BulkEditPartialState, initialBulkEditState } from './bulkedit.reducer';
import * as BulkEditSelectors from './bulkedit.selectors';

describe('BulkEdit Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getBulkEditId = (it: BulkEditEntity) => it.id;
  const createBulkEditEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    }) as BulkEditEntity;

  let state: BulkEditPartialState;

  beforeEach(() => {
    state = {
      bulkEdit: bulkEditAdapter.setAll(
        [createBulkEditEntity('PRODUCT-AAA'), createBulkEditEntity('PRODUCT-BBB'), createBulkEditEntity('PRODUCT-CCC')],
        {
          ...initialBulkEditState,
          selectedId: 'PRODUCT-BBB',
          error: ERROR_MSG,
          loaded: true,
        }
      ),
    };
  });

  describe('BulkEdit Selectors', () => {
    it('selectAllBulkEdit() should return the list of BulkEdit', () => {
      const results = BulkEditSelectors.selectAllBulkEdit(state);
      const selId = getBulkEditId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('selectEntity() should return the selected Entity', () => {
      const result = BulkEditSelectors.selectEntity(state) as BulkEditEntity;
      const selId = getBulkEditId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it('selectBulkEditLoaded() should return the current "loaded" status', () => {
      const result = BulkEditSelectors.selectBulkEditLoaded(state);

      expect(result).toBe(true);
    });

    it('selectBulkEditError() should return the current "error" state', () => {
      const result = BulkEditSelectors.selectBulkEditError(state);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
