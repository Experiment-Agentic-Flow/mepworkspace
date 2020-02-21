import { Entity, ItemManagerState } from './item-manager.reducer';
import { itemManagerQuery } from './item-manager.selectors';

describe('ItemManager Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getItemManagerId = it => it['id'];

  let storeState;

  beforeEach(() => {
    const createItemManager = (id: string, name = ''): Entity => ({
      id,
      name: name || `name-${id}`
    });
    storeState = {
      itemManager: {
        list: [createItemManager('PRODUCT-AAA'), createItemManager('PRODUCT-BBB'), createItemManager('PRODUCT-CCC')],
        selectedId: 'PRODUCT-BBB',
        error: ERROR_MSG,
        loaded: true
      }
    };
  });

  describe('ItemManager Selectors', () => {
    it('getAllItemManager() should return the list of ItemManager', () => {
      const results = itemManagerQuery.getAllItemManager(storeState);
      const selId = getItemManagerId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelectedItemManager() should return the selected Entity', () => {
      const result = itemManagerQuery.getSelectedItemManager(storeState);
      const selId = getItemManagerId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = itemManagerQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = itemManagerQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
