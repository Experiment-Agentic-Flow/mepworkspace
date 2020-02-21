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
        managedItems: [createItemManager('PRODUCT-AAA'), createItemManager('PRODUCT-BBB'), createItemManager('PRODUCT-CCC')],
        managedItemsLoaded: true
      }
    };
  });

  describe('Item Manager Selectors', () => {
    it('getManagedItems() should return the list of managed items', () => {
      const results = itemManagerQuery.getManagedItems(storeState);
      expect(results.length).toBe(3);
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = itemManagerQuery.getLoaded(storeState);
      expect(result).toBe(true);
    });

  });
});
