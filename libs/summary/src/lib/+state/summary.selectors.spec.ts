import { SummaryState, SUMMARY_FEATURE_KEY } from './summary.reducer';
import { summaryQuery } from './summary.selectors';

describe('Summary Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getPricedItemById = it => it['id'];

  let storeState: { [SUMMARY_FEATURE_KEY]: SummaryState};

  beforeEach(() => {
    const createPricedItem = (id: string, name = '') => ({
      id,
      name: name || `name-${id}`
    });
    storeState = {
      summary: {
        summary: <any>{
          pricedItems: [createPricedItem('item-1'), createPricedItem('item-2'), createPricedItem('item-3')],
        },
        selectedPricedItemIds: ['item-1', 'item-3'],
        error: ERROR_MSG,
        summaryLoaded: true,
      }
    };
  });

  describe('Summary Selectors', () => {
    it('getPricedItems() should return the list of priced items', () => {
      const results = summaryQuery.getPricedItems(storeState);
      const selId = getPricedItemById(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('item-2');
    });

    it('getPricedItems() should return an empty array if summary is not loaded', () => {
      const results = summaryQuery.getPricedItems(<any>{
        [SUMMARY_FEATURE_KEY]: {
          summaryLoaded: false
        }
      });

      expect(results).toEqual([]);
    });

    it('getSelectedPricedItems() should return the ids of all selected priced items', () => {

      const selectedItems = ['item-1', 'item-3'];
      
      const results = summaryQuery.getSelectedPricedItemIds(
        <any>{
          [SUMMARY_FEATURE_KEY]: {
            summaryLoaded: true,
            selectedPricedItemIds: selectedItems
          }
        });
      
      expect(results).toEqual(selectedItems);

    });

    

    it('getQuotedItems() should return the list of quoted items', () => {
      const results = summaryQuery.getQuotedItems(<any>{
        [SUMMARY_FEATURE_KEY]: {
          summary: { quotedItems: [{ id: 'quoted-item-1' }, { id: 'quoted-item-2' }] },
          summaryLoaded: true
        }
      });

      expect(results).toEqual(<any>[{ id: 'quoted-item-1' }, { id: 'quoted-item-2' }]);
    });

    it('getQuotedItems() should return an empty array if summary is not loaded', () => {
      const results = summaryQuery.getQuotedItems(<any>{
        [SUMMARY_FEATURE_KEY]: {
          summaryLoaded: false
        }
      });

      expect(results).toEqual([]);
    });

    it("getSummaryLoaded() should return the current 'loaded' status", () => {
      const result = summaryQuery.getSummaryLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = summaryQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });

    it('getSummary should return the summary object', () => {
      const result = summaryQuery.getSummary(storeState);

      expect(result).toBe(storeState[SUMMARY_FEATURE_KEY].summary);    
    });
  });
});
