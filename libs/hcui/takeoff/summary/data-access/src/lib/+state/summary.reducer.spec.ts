import {
  LoadSummaryNotification,
  SummaryNotificationLoaded,
  SummaryNotificationError,
  PriceUpdateEstimateLineItemsLoaded,
  CheckingPriceUpdateForEstimateLineItems,
  ApplyPricingUpdateforEstimateLineItems,
  ApplyPricingUpdateforEstimateLineItemsSuccess,
  ApplyPricingUpdateforEstimateLineItemsError,
  FilterSummaryPricingUpdateItems,
  FilterSummaryMissingPriceItems,
  FilterSummaryMissingLaborItems,
  SummaryGridLoadSuccess,
  ClearNotificationsFilter,
  GetReplacedItemDetailSuccess,
  AlternateItemSelected,
  ManufacturerPricingUpdate,
  CheckingPrices,
  ApplyingPrices,
  PricingUpdateCompleted,
  PricingUpdateFailed,
  SummaryLoaded,
} from './summary.actions';
import { SummaryState, summaryReducer, initialState } from './summary.reducer';
import { SummaryNotification } from '../models/summary-notification-model';
import { ROUTER_NAVIGATED } from '@ngrx/router-store';
import { ReplacedItemDetail } from '../models/replaced-item-detail.model';
import { ManufacturerPriceUpdateStatus } from '../models/manufacturer-price-update-status.model';

describe('Summary Reducer', () => {
  describe('pricing update actions', () => {
    [
      {
        action: new SummaryLoaded('1'),
        currentPricingUpdateStatus: { progress: 20, progressText: 'test' },
        newPricingUpdateStatus: { progress: 0, progressText: '' },
      },
      {
        action: new ManufacturerPricingUpdate('1', '1', false),
        currentPricingUpdateStatus: { progress: 20, progressText: 'test' },
        newPricingUpdateStatus: { progress: 0, progressText: '' },
      },
      {
        action: new CheckingPrices(),
        currentPricingUpdateStatus: { progress: 0, progressText: '' },
        newPricingUpdateStatus: {
          progress: 30,
          progressText: ManufacturerPriceUpdateStatus.CheckingPrices,
        },
      },
      {
        action: new ApplyingPrices(),
        currentPricingUpdateStatus: { progress: 0, progressText: '' },
        newPricingUpdateStatus: {
          progress: 70,
          progressText: ManufacturerPriceUpdateStatus.ApplyingPrices,
        },
      },
      {
        action: new PricingUpdateCompleted(),
        currentPricingUpdateStatus: { progress: 0, progressText: '' },
        newPricingUpdateStatus: {
          progress: 100,
          progressText: ManufacturerPriceUpdateStatus.PricingUpdateCompleted,
        },
      },
      {
        action: new PricingUpdateFailed(),
        currentPricingUpdateStatus: { progress: 70, progressText: '' },
        newPricingUpdateStatus: {
          progress: 70,
          progressText: ManufacturerPriceUpdateStatus.PricingUpdateFailed,
        },
      },
    ].forEach((input) => {
      it(`should set the pricingUpdateStatus to progress: ${input.newPricingUpdateStatus.progress} and progressText: ${input.newPricingUpdateStatus.progressText}`, () => {
        const state = <any>{ pricingUpdateStatus: input.currentPricingUpdateStatus };
        const result: SummaryState = summaryReducer(state, input.action);

        expect(result.pricingUpdateStatus).toEqual(input.newPricingUpdateStatus);
      });
    });
  });

  describe('valid summary notification actions', () => {
    describe('LoadSummaryNotification', () => {
      it('should set the summary notification state loaded to false', () => {
        const action = new LoadSummaryNotification();

        const state = <any>{ summaryNotificationLoaded: true };
        const result: SummaryState = summaryReducer(state, action);

        expect(result.summaryNotificationLoaded).toBe(false);
      });
    });

    describe('SummaryNotificationLoaded', () => {
      it('should set the summary notifications when passed SummaryLoaded', () => {
        const notification: SummaryNotification = <any>{ missingLaborCount: 10, missingNetPriceCount: 20 };
        const action = new SummaryNotificationLoaded(notification);
        const result: SummaryState = summaryReducer(initialState, action);

        expect(result.summaryNotificationLoaded).toBe(true);
        expect(result.summaryNotification).toEqual(notification);
      });

      it('should disable the filter missing price items if there is no missing price notifications', () => {
        const notification: SummaryNotification = <any>{ missingLaborCount: 10, missingNetPriceCount: 0 };
        const action = new SummaryNotificationLoaded(notification);
        const state: SummaryState = {
          ...initialState,
          filterMissingPriceItems: true,
        };
        const result: SummaryState = summaryReducer(state, action);

        expect(result.filterMissingPriceItems).toEqual(false);
      });

      it('should disable the filter missing labor items if there is no missing labor notifications', () => {
        const notification: SummaryNotification = <any>{ missingLaborCount: 0, missingNetPriceCount: 10 };
        const action = new SummaryNotificationLoaded(notification);
        const state: SummaryState = {
          ...initialState,
          filterMissingLaborItems: true,
        };
        const result: SummaryState = summaryReducer(state, action);

        expect(result.filterMissingLaborItems).toEqual(false);
      });

      it('should not disable the filter missing labor items if there is missing labor notifications', () => {
        const notification: SummaryNotification = <any>{ missingLaborCount: 2, missingNetPriceCount: 20 };
        const action = new SummaryNotificationLoaded(notification);
        const state: SummaryState = {
          ...initialState,
          filterMissingLaborItems: true,
        };
        const result: SummaryState = summaryReducer(state, action);

        expect(result.filterMissingLaborItems).toEqual(true);
      });

      it('should not disable the filter missing price items if there is missing price notifications', () => {
        const notification: SummaryNotification = <any>{ missingLaborCount: 10, missingNetPriceCount: 2 };
        const action = new SummaryNotificationLoaded(notification);
        const state: SummaryState = {
          ...initialState,
          filterMissingPriceItems: true,
        };
        const result: SummaryState = summaryReducer(state, action);

        expect(result.filterMissingPriceItems).toEqual(true);
      });
    });

    describe('SummaryNotificationError', () => {
      it('should set the summary notifications to empty when passed SummaryNotificationError', () => {
        const action = new SummaryNotificationError(<any>{});
        const result: SummaryState = summaryReducer(undefined, action);

        expect(result.summaryNotificationLoaded).toBe(false);
        expect(result.summaryNotification).toBeNull();
      });
    });
  });

  describe('CheckingPriceUpdateForEstimateLineItems', () => {
    it('should set "priceUpdateEstimateLineItemsLoaded" status as false when checking price update for estimate line items', () => {
      const previousState = <any>{
        priceUpdateEstimateLineItemsLoaded: true,
      };
      const action = new CheckingPriceUpdateForEstimateLineItems();
      const result = summaryReducer(previousState, action);

      expect(result.priceUpdateEstimateLineItemsLoaded).toBeFalsy();
    });

    it('should clear the existing price update estimate line items', () => {
      const previousState = <any>{
        priceUpdateEstimateLineItems: [
          {
            itemId: '1',
            catalog: 'luckins',
            unitPrice: 10,
            labor: 20,
          },
        ],
      };
      const action = new CheckingPriceUpdateForEstimateLineItems();
      const result = summaryReducer(previousState, action);

      expect(result.priceUpdateEstimateLineItems).toEqual([]);
    });
  });

  describe('PriceUpdateEstimateLineItemsLoaded', () => {
    it('should set "priceUpdateEstimateLineItemsLoaded" status as true after getting updated price estimate line items', () => {
      const previousState = <any>{
        priceUpdateEstimateLineItemsLoaded: false,
      };
      const action = new PriceUpdateEstimateLineItemsLoaded([]);
      const result = summaryReducer(previousState, action);

      expect(result.priceUpdateEstimateLineItemsLoaded).toBeTruthy();
    });

    it('should load updated price estimate line items', () => {
      const previousState = <any>{
        priceUpdateEstimateLineItems: [],
      };
      const action = new PriceUpdateEstimateLineItemsLoaded([
        {
          itemId: '1',
          catalog: 'luckins',
          sizeString: '1',
          labor: 10,
          unitPrice: 20,
        },
      ]);
      const result = summaryReducer(previousState, action);

      expect(result.priceUpdateEstimateLineItems).toEqual([
        {
          itemId: '1',
          catalog: 'luckins',
          sizeString: '1',
          labor: 10,
          unitPrice: 20,
        },
      ]);
    });
  });

  describe('PricingUpdateforEstimateLineItems Actions', () => {
    it('should set priceUpdateEstimateLineItemsInProgress status as true when update started', () => {
      const previousState = <any>{
        priceUpdateEstimateLineItemsInProgress: false,
      };
      const action = new ApplyPricingUpdateforEstimateLineItems();
      const result = summaryReducer(previousState, action);

      expect(result.priceUpdateEstimateLineItemsInProgress).toBeTruthy();
    });

    it('should set priceUpdateEstimateLineItemsInProgress status as false once update done', () => {
      const previousState = <any>{
        priceUpdateEstimateLineItemsInProgress: true,
        priceUpdateEstimateLineItemsCompleted: false,
      };
      const action = new ApplyPricingUpdateforEstimateLineItemsSuccess('success');
      const result = summaryReducer(previousState, action);

      expect(result.priceUpdateEstimateLineItemsInProgress).toBeFalsy();
    });

    it('should set priceUpdateEstimateLineItemsCompleted status as true once update done', () => {
      const previousState = <any>{
        priceUpdateEstimateLineItemsInProgress: true,
        priceUpdateEstimateLineItemsCompleted: false,
      };
      const action = new ApplyPricingUpdateforEstimateLineItemsSuccess('success');
      const result = summaryReducer(previousState, action);

      expect(result.priceUpdateEstimateLineItemsCompleted).toBeTruthy();
    });

    it('should set priceUpdateEstimateLineItemsInProgress status as false once update has error', () => {
      const previousState = <any>{
        priceUpdateEstimateLineItemsInProgress: true,
        priceUpdateEstimateLineItemsCompleted: false,
      };
      const action = new ApplyPricingUpdateforEstimateLineItemsError('failed');
      const result = summaryReducer(previousState, action);

      expect(result.priceUpdateEstimateLineItemsInProgress).toBeFalsy();
    });

    it('should disable filterPricingUpdateItems after apply pricing update success', () => {
      const previousState = <any>{
        filterPricingUpdateItems: true,
      };
      const action = new ApplyPricingUpdateforEstimateLineItemsSuccess('success');
      const result = summaryReducer(previousState, action);

      expect(result.filterPricingUpdateItems).toBeFalsy();
    });
  });

  describe('Summary items filters', () => {
    it('should set appropriate filter flags when applying the Pricing Update filter', () => {
      const previousState = <any>{
        filterPricingUpdateItems: false,
        filterMissingPriceItems: true,
        filterMissingLaborItems: false,
      };
      const action = new FilterSummaryPricingUpdateItems(true);
      const result = summaryReducer(previousState, action);

      expect(result.filterPricingUpdateItems).toBeTruthy();
      expect(result.filterMissingPriceItems).toBeFalsy();
      expect(result.filterMissingLaborItems).toBeFalsy();
    });

    it('should set appropriate filter flags when clearing the Pricing Update filter', () => {
      const previousState = <any>{
        filterPricingUpdateItems: false,
        filterMissingPriceItems: true,
        filterMissingLaborItems: false,
      };
      const action = new FilterSummaryPricingUpdateItems(false);
      const result = summaryReducer(previousState, action);

      expect(result.filterPricingUpdateItems).toBeFalsy();
      expect(result.filterMissingPriceItems).toBeFalsy();
      expect(result.filterMissingLaborItems).toBeFalsy();
    });

    it('should set appropriate filter flags when applying the Missing Price filter', () => {
      const previousState = <any>{
        filterPricingUpdateItems: true,
        filterMissingPriceItems: false,
        filterMissingLaborItems: false,
      };
      const action = new FilterSummaryMissingPriceItems(true);
      const result = summaryReducer(previousState, action);

      expect(result.filterPricingUpdateItems).toBeFalsy();
      expect(result.filterMissingPriceItems).toBeTruthy();
      expect(result.filterMissingLaborItems).toBeFalsy();
    });

    it('should set appropriate filter flags when clearing the Missing Price filter', () => {
      const previousState = <any>{
        filterPricingUpdateItems: false,
        filterMissingPriceItems: true,
        filterMissingLaborItems: false,
      };
      const action = new FilterSummaryMissingPriceItems(false);
      const result = summaryReducer(previousState, action);

      expect(result.filterPricingUpdateItems).toBeFalsy();
      expect(result.filterMissingPriceItems).toBeFalsy();
      expect(result.filterMissingLaborItems).toBeFalsy();
    });

    it('should set appropriate filter flags when applying the Missing Labor filter', () => {
      const previousState = <any>{
        filterPricingUpdateItems: true,
        filterMissingPriceItems: false,
        filterMissingLaborItems: false,
      };
      const action = new FilterSummaryMissingLaborItems(true);
      const result = summaryReducer(previousState, action);

      expect(result.filterPricingUpdateItems).toBeFalsy();
      expect(result.filterMissingPriceItems).toBeFalsy();
      expect(result.filterMissingLaborItems).toBeTruthy();
    });

    it('should set appropriate filter flags when clearing the Missing Labor filter', () => {
      const previousState = <any>{
        filterPricingUpdateItems: false,
        filterMissingPriceItems: false,
        filterMissingLaborItems: true,
      };
      const action = new FilterSummaryMissingLaborItems(false);
      const result = summaryReducer(previousState, action);

      expect(result.filterPricingUpdateItems).toBeFalsy();
      expect(result.filterMissingPriceItems).toBeFalsy();
      expect(result.filterMissingLaborItems).toBeFalsy();
    });
  });

  describe('Summary Grid', () => {
    it('should update the summary grid as loaded when handling the load success action', () => {
      const previousState = <any>{
        summaryGridLoaded: false,
      };
      const action = new SummaryGridLoadSuccess();
      const result = summaryReducer(previousState, action);

      expect(result.summaryGridLoaded).toEqual(true);
    });

    it('should update the summary grid as no longer loaded after apply pricing update success', () => {
      const previousState = <any>{
        summaryGridLoaded: true,
      };
      const action = new ApplyPricingUpdateforEstimateLineItemsSuccess('success');
      const result = summaryReducer(previousState, action);

      expect(result.summaryGridLoaded).toBeFalsy();
    });
  });

  describe('ClearNotificationsFilter', () => {
    it('should clear filtered price update items', () => {
      const previousState = <any>{
        filterPricingUpdateItems: true,
      };
      const action = new ClearNotificationsFilter();
      const result = summaryReducer(previousState, action);

      expect(result.filterPricingUpdateItems).toBeFalsy();
    });
    it('should clear filtered missing price items', () => {
      const previousState = <any>{
        filterMissingPriceItems: true,
      };
      const action = new ClearNotificationsFilter();
      const result = summaryReducer(previousState, action);

      expect(result.filterMissingPriceItems).toBeFalsy();
    });
    it('should clear filtered missing labor items', () => {
      const previousState = <any>{
        filterMissingLaborItems: true,
      };
      const action = new ClearNotificationsFilter();
      const result = summaryReducer(previousState, action);

      expect(result.filterMissingLaborItems).toBeFalsy();
    });
  });

  describe('AlternateItemSelected', () => {
    it('should reset selected replaced item detail when alternate items selected', () => {
      const replacedId = '1';
      const previousState = { selectedReplacedItemDetail: { id: 1 } } as any;
      const action = new AlternateItemSelected(replacedId);
      const result = summaryReducer(previousState, action);

      expect(result.selectedReplacedItemDetail).toBeNull();
    });
  });

  describe('GetReplacedItemDetailSuccess', () => {
    it('should cache new replaced item detail when get replaced item detail got success', () => {
      const replacedItemDetail = { id: '1' } as ReplacedItemDetail;
      const previousState = <any>{
        replacedItemDetails: [],
      };
      const action = new GetReplacedItemDetailSuccess(replacedItemDetail, true);
      const result = summaryReducer(previousState, action);

      expect(result.replacedItemDetails).toEqual([replacedItemDetail]);
    });

    it('should not cache existing replaced item detail when get replaced item detail got success', () => {
      const replacedItemDetail = { id: '1' } as ReplacedItemDetail;
      const previousState = <any>{
        replacedItemDetails: [replacedItemDetail],
      };
      const action = new GetReplacedItemDetailSuccess(replacedItemDetail);
      const result = summaryReducer(previousState, action);

      expect(result.replacedItemDetails).toEqual([replacedItemDetail]);
    });

    it('should set selected replaced item detail when get replaced item detail got success', () => {
      const selectedReplacedItemDetail = { id: '1' } as ReplacedItemDetail;
      const previousState = <any>{
        replacedItemDetails: [],
      };
      const action = new GetReplacedItemDetailSuccess(selectedReplacedItemDetail);
      const result = summaryReducer(previousState, action);

      expect(result.selectedReplacedItemDetail).toEqual(selectedReplacedItemDetail);
    });
  });

  describe('ROUTER_NAVIGATED', () => {
    it('should clear filtered price update items when router is navigated', () => {
      const previousState = <any>{
        filterPricingUpdateItems: true,
      };
      const action: any = { type: ROUTER_NAVIGATED, payload: undefined };
      const result = summaryReducer(previousState, action);

      expect(result.filterPricingUpdateItems).toBeFalsy();
    });

    it('should clear filtered missing price items when router is navigated', () => {
      const previousState = <any>{
        filterMissingPriceItems: true,
      };
      const action: any = { type: ROUTER_NAVIGATED, payload: undefined };
      const result = summaryReducer(previousState, action);

      expect(result.filterMissingPriceItems).toBeFalsy();
    });

    it('should clear filtered missing labor items', () => {
      const previousState = <any>{
        filterMissingLaborItems: true,
      };
      const action: any = { type: ROUTER_NAVIGATED, payload: undefined };
      const result = summaryReducer(previousState, action);

      expect(result.filterMissingLaborItems).toBeFalsy();
    });

    it('should reset notifications loaded to false when router is navigated', () => {
      const previousState = <any>{
        summaryNotificationLoaded: true,
      };
      const action: any = { type: ROUTER_NAVIGATED, payload: undefined };
      const result = summaryReducer(previousState, action);

      expect(result.summaryNotificationLoaded).toBeFalsy();
    });

    it('should reset grid loaded to false when router is navigated', () => {
      const previousState = <any>{
        summaryGridLoaded: true,
      };
      const action: any = { type: ROUTER_NAVIGATED, payload: undefined };
      const result = summaryReducer(previousState, action);

      expect(result.summaryGridLoaded).toBeFalsy();
    });

    it('should reset replaced item details when router is navigated', () => {
      const previousState = <any>{
        replacedItemDetails: [{ id: '1' }],
      };
      const action: any = { type: ROUTER_NAVIGATED, payload: undefined };
      const result = summaryReducer(previousState, action);

      expect(result.replacedItemDetails).toEqual([]);
    });
  });
});
