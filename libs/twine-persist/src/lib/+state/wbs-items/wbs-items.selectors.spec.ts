import { WbsItem, WbsItemsState } from './wbs-items.reducer';
import { wbsItemsQuery } from './wbs-items.selectors';

describe('WbsItems Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getWbsItemsId = it => it['id'];

  let storeState;

  beforeEach(() => {
    const createWbsItems = (id: string): WbsItem => ({
      id
    });
    storeState = {
      wbsItems: {
        list: [createWbsItems('PRODUCT-AAA'), createWbsItems('PRODUCT-BBB'), createWbsItems('PRODUCT-CCC')],
        selectedId: 'PRODUCT-BBB',
        error: ERROR_MSG,
        loaded: true
      }
    };
  });

  //TODO: Make those skipped unit test to get pass
  describe('WbsItems Selectors', () => {
    xit('getAllWbsItems() should return the list of WbsItems', () => {
      const results = wbsItemsQuery.getAllWbsItems(storeState);
      const selId = getWbsItemsId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    xit('getSelectedWbsItems() should return the selected WbsItem', () => {
      const result = wbsItemsQuery.getSelectedWbsItems(storeState);
      const selId = getWbsItemsId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = wbsItemsQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = wbsItemsQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
