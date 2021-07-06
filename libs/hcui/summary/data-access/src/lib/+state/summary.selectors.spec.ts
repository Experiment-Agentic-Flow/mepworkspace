import { SummaryState, SUMMARY_FEATURE_KEY } from './summary.reducer';
import { summaryQuery } from './summary.selectors';
import { PriceUpdateStatus } from '../models/price-update-status.enum';

describe('Summary Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getPricedItemById = (it) => it['id'];

  let storeState: { [SUMMARY_FEATURE_KEY]: SummaryState };

  beforeEach(() => {
    const createPricedItem = (id: string, name = '') => ({
      id,
      name: name || `name-${id}`,
    });
    storeState = {
      summary: {
        summary: <any>{
          pricedItems: [createPricedItem('item-1'), createPricedItem('item-2'), createPricedItem('item-3')],
        },
        selectedPricedItemIds: ['item-1', 'item-3'],
        error: ERROR_MSG,
        summaryLoaded: true,
        priceUpdateStatus: PriceUpdateStatus.Undefined,
        summaryNotificationLoaded: true,
        summaryNotification: <any>{ missingLaborCount: 0, missingNetPriceCount: 0 },
        priceUpdateEstimateLineItems: [],
        priceUpdateEstimateLineItemsLoaded: true,
        priceUpdateEstimateLineItemsCompleted: false,
        priceUpdateEstimateLineItemsInProgress: false,
        filterPricingUpdateItems: false,
        filterMissingPriceItems: false,
        filterMissingLaborItems: false,
        summaryGridLoaded: false,
      },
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
          summaryLoaded: false,
        },
      });

      expect(results).toEqual([]);
    });

    it('getSelectedPricedItemIds() should return the ids of all selected priced items', () => {
      const results = summaryQuery.getSelectedPricedItemIds(storeState);

      expect(results).toEqual(storeState.summary.selectedPricedItemIds);
    });

    it('getSelectedPricedItems() should return the ids of all selected priced items', () => {
      const results = summaryQuery.getSelectedPricedItems(storeState);

      expect(results).not.toEqual(null);
    });

    it('getVendors() should return the list of vendors when loaded', () => {
      storeState.summary.summary.pricedItems[0].vendor = 'vendor-1';
      storeState.summary.summary.pricedItems[1].vendor = 'vendor-2';
      const results = summaryQuery.getVendors(storeState);

      expect(results[0].vendor).toEqual('vendor-1');
      expect(results[1].vendor).toEqual('vendor-2');
      expect(results[2].vendor).toEqual(undefined);
    });

    it('getVendors() should return empty list when not loaded', () => {
      storeState.summary.summary.pricedItems[0].vendor = 'vendor-1';
      storeState.summary.summary.pricedItems[1].vendor = 'vendor-2';
      storeState.summary.summaryLoaded = false;
      const results = summaryQuery.getVendors(storeState);

      expect(results).toEqual([]);
    });

    it('getVendors() should return empty list when there is no summary in state', () => {
      delete storeState.summary.summary;
      const results = summaryQuery.getVendors(storeState);

      expect(results).toEqual([]);
    });

    it('getVendors() should return empty list when there are no priced items', () => {
      delete storeState.summary.summary.pricedItems;
      const results = summaryQuery.getVendors(storeState);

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

    it('getSummaryGridLoaded should return the summary grid loaded state', () => {
      const result = summaryQuery.getSummaryGridLoaded(storeState);

      expect(result).toBe(storeState[SUMMARY_FEATURE_KEY].summaryGridLoaded);
    });
  });

  describe('Summary Notification Selectors', () => {
    it('getSummaryNotifications should return the summary notification object', () => {
      const result = summaryQuery.getSummaryNotifications(storeState);

      expect(result).toBe(storeState[SUMMARY_FEATURE_KEY].summaryNotification);
    });

    it("getSummaryNotificationLoaded() should return the current 'loaded' status", () => {
      const result = summaryQuery.getSummaryNotificationLoaded(storeState);

      expect(result).toBe(true);
    });
  });

  describe('Pricing Update for Estimate Line Item Selectors', () => {
    it('getPriceUpdateEstimateLineItemsInProgress should return false', () => {
      const result = summaryQuery.getPriceUpdateEstimateLineItemsInProgress(storeState);

      expect(result).toBeFalsy();
    });

    it('getPriceUpdateEstimateLineItemsInProgress should return true', () => {
      storeState[SUMMARY_FEATURE_KEY].priceUpdateEstimateLineItemsInProgress = true;
      const result = summaryQuery.getPriceUpdateEstimateLineItemsInProgress(storeState);

      expect(result).toBeTruthy();
    });
  });

  describe('getPriceUpdatedEstimateLineItems', () => {
    it('should get price update estimate line items', () => {
      const state = {
        summary: {
          priceUpdateEstimateLineItemsLoaded: true,
          priceUpdateEstimateLineItems: [
            {
              itemId: '1',
              sizeString: '1',
              catalog: 'luckins',
              unitPrice: 10,
              labor: 20,
              priceLaborUnit: 1,
              priceLaborUnitDisplayValue: '1',
            },
          ],
        },
      };

      const result = summaryQuery.getPriceUpdateEstimateLineItems(state);
      expect(result).toEqual([
        {
          itemId: '1',
          catalog: 'luckins',
          unitPrice: 10,
          labor: 20,
          priceLaborUnit: 1,
          priceLaborUnitDisplayValue: '1',
          sizeString: '1',
        },
      ]);
    });
  });
});
