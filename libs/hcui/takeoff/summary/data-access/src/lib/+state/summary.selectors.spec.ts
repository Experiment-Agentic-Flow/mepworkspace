import { ReplacedItemDetail } from '../models/replaced-item-detail.model';
import { SummaryState, SUMMARY_FEATURE_KEY } from './summary.reducer';
import { summaryQuery } from './summary.selectors';

describe('Summary Selectors', () => {
  let storeState: { [SUMMARY_FEATURE_KEY]: SummaryState };

  beforeEach(() => {
    storeState = {
      summary: {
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
        replacedItemDetails: [],
        selectedReplacedItemDetail: null,
        pricingUpdateStatus: { progress: 0, progressText: '' },
      },
    };
  });

  describe('Summary Selectors', () => {
    it('getSummaryGridLoaded should return the summary grid loaded state', () => {
      const result = summaryQuery.getSummaryGridLoaded(storeState);

      expect(result).toEqual(storeState[SUMMARY_FEATURE_KEY].summaryGridLoaded);
    });
  });

  describe('Summary Notification Selectors', () => {
    it('getSummaryNotifications should return the summary notification object', () => {
      const result = summaryQuery.getSummaryNotifications(storeState);

      expect(result).toEqual(storeState[SUMMARY_FEATURE_KEY].summaryNotification);
    });

    it('getSummaryNotifications should return the empty notification object if notifications not loaded', () => {
      const state = {
        summary: {
          summaryNotificationLoaded: false,
        },
      };
      const result = summaryQuery.getSummaryNotifications(state);

      expect(result).toEqual({ missingLaborCount: 0, missingNetPriceCount: 0 });
    });

    it("getSummaryNotificationLoaded() should return the current 'loaded' status", () => {
      const result = summaryQuery.getSummaryNotificationLoaded(storeState);

      expect(result).toEqual(true);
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
          sizeString: '1',
        },
      ]);
    });

    it('should get empty price update estimate line items if priceUpdateEstimateLineItemsLoaded is false', () => {
      const state = {
        summary: {
          priceUpdateEstimateLineItemsLoaded: false,
        },
      };

      const result = summaryQuery.getPriceUpdateEstimateLineItems(state);
      expect(result).toEqual([]);
    });
  });

  describe('getPriceUpdateEstimateLineItemsIsCompleted', () => {
    it('should return price update estimate line items are completed', () => {
      const result = summaryQuery.getPriceUpdateEstimateLineItemsIsCompleted(storeState);

      expect(result).toEqual(false);
    });
  });

  describe('getArePricingUpdateItemsFiltered', () => {
    it('should return pricing update items are filtered', () => {
      const result = summaryQuery.getArePricingUpdateItemsFiltered(storeState);

      expect(result).toEqual(false);
    });
  });

  describe('getAreMissingPriceItemsFiltered', () => {
    it('should return missing price items are filtered', () => {
      const result = summaryQuery.getAreMissingPriceItemsFiltered(storeState);

      expect(result).toEqual(false);
    });
  });

  describe('getAreMissingLaborItemsFiltered', () => {
    it('should return missing labor items are filtered', () => {
      const result = summaryQuery.getAreMissingLaborItemsFiltered(storeState);

      expect(result).toEqual(false);
    });
  });

  describe('getReplacedItemDetails', () => {
    it('should return replaced item details', () => {
      const result = summaryQuery.getReplacedItemDetails(storeState);

      expect(result).toEqual([]);
    });
  });

  describe('getSelectedReplacedItemDetail', () => {
    it('should return selected replaced item detail', () => {
      const state = {
        summary: {
          selectedReplacedItemDetail: { id: '1' },
        },
      };
      const result = summaryQuery.getSelectedReplacedItemDetail(state);

      expect(result).toEqual({ id: '1' } as ReplacedItemDetail);
    });
  });

  describe('getPricingUpdateStatus ', () => {
    it('should return pricing update status ', () => {
      const state = {
        summary: {
          pricingUpdateStatus: { progress: 0, progressText: '' },
        },
      };
      const result = summaryQuery.getPricingUpdateStatus(state);

      expect(result).toEqual({ progress: 0, progressText: '' });
    });
  });
});
