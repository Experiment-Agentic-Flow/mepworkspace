import {
  SummaryLoaded,
  UpdatePricedItemDiscountMultiplier,
  UpdatePricedItemNetPrice,
  UpdatePricedItemLaborHours,
  UpdateSelectedPricedItems,
  BulkUpdatePricedItemDiscountMultiplier,
  ApplyPricingUpdateSuccess,
  ApplyPricingUpdate,
  ApplyPricingUpdateError,
  LoadSummary,
  UpdatePricedItemVendor,
  SummarySaved,
  SaveAndRefreshPage,
  RequestVendorQuoteSent,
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
} from './summary.actions';
import { SummaryState, summaryReducer, initialState } from './summary.reducer';
import { TakeoffSummary } from '../models/takeoff-summary.model';
import { PriceUpdateStatus } from '../models/price-update-status.enum';
import { ROUTER_NAVIGATED } from '@ngrx/router-store';
import { SummaryNotification } from '../models/summary-notification-model';

describe('Summary Reducer', () => {
  describe('valid summary actions', () => {
    describe('LoadSummary', () => {
      it('should set the summary state loaded to false', () => {
        const action = new LoadSummary();

        const state = <any>{ summaryLoaded: true };
        const result: SummaryState = summaryReducer(state, action);

        expect(result.summaryLoaded).toBe(false);
      });
    });

    describe('SummaryLoaded', () => {
      it('should set the summary when passed SummaryLoaded', () => {
        const summary: TakeoffSummary = <any>{};
        const action = new SummaryLoaded(summary);
        const result: SummaryState = summaryReducer(undefined, action);

        expect(result.summaryLoaded).toBe(true);
        expect(result.summary).toEqual(summary);
      });
    });
  });

  describe('valid priced item actions', () => {
    it('should update priced item discount multiplier field when processing UpdatePricedItemDiscountMultiplier action', () => {
      const state: SummaryState = <any>{
        summary: { pricedItems: [<any>{ id: 'id', netPrice: 10, discountMultiplier: 1.0, price: 10 }] },
        summaryLoaded: true,
      };
      summaryReducer(state, <any>{});

      const action = new UpdatePricedItemDiscountMultiplier({ ids: ['id'], discountMultiplier: 0.5 });
      const currentState = summaryReducer(state, action);
      expect(currentState.summary.pricedItems.filter((item) => item.id === 'id')[0].discountMultiplier).toBe(0.5);
    });

    it('should NOT update priced item discount multiplier field for an item that has a price of 0 when processing UpdatePricedItemDiscountMultiplier action', () => {
      const state: SummaryState = <any>{
        summary: { pricedItems: [<any>{ id: 'id', netPrice: 10, discountMultiplier: 0.0, price: 0 }] },
        summaryLoaded: true,
      };
      summaryReducer(state, <any>{});

      const action = new UpdatePricedItemDiscountMultiplier({ ids: ['id'], discountMultiplier: 0.5 });
      const currentState = summaryReducer(state, action);
      expect(currentState.summary.pricedItems[0].discountMultiplier).toBe(0.0);
    });

    it('should update priced item discount multiplier field for selected items when processing BulkUpdatePricedItemDiscountMultiplier action', () => {
      const selectedItemIds = ['id-1', 'id-3'];

      const state: SummaryState = <any>{
        summary: {
          pricedItems: [
            <any>{ id: 'id-1', netPrice: 10, discountMultiplier: 1.0, price: 10 },
            <any>{ id: 'id-2', netPrice: 10, discountMultiplier: 1.0, price: 10 },
            <any>{ id: 'id-3', netPrice: 10, discountMultiplier: 1.0, price: 10 },
          ],
        },
        summaryLoaded: true,
        selectedPricedItemIds: selectedItemIds,
      };
      summaryReducer(state, <any>{});

      const action = new BulkUpdatePricedItemDiscountMultiplier({ discountMultiplier: 0.5 });
      const currentState = summaryReducer(state, action);
      expect(
        currentState.summary.pricedItems
          .filter((item) => selectedItemIds.indexOf(item.id) >= 0)
          .some((item) => item.discountMultiplier !== 0.5)
      ).toBe(false);
    });

    it('should update priced item discount multiplier field for selected items that have been rolled up when processing BulkUpdatePricedItemDiscountMultiplier action', () => {
      const selectedItemIds = ['id-1,id-2'];

      const state: SummaryState = <any>{
        summary: {
          pricedItems: [
            <any>{ id: 'id-1', netPrice: 10, discountMultiplier: 1.0, price: 10 },
            <any>{ id: 'id-2', netPrice: 10, discountMultiplier: 1.0, price: 10 },
          ],
        },
        summaryLoaded: true,
        selectedPricedItemIds: selectedItemIds,
      };
      summaryReducer(state, <any>{});

      const action = new BulkUpdatePricedItemDiscountMultiplier({ discountMultiplier: 0.5 });
      const currentState = summaryReducer(state, action);
      expect(
        currentState.summary.pricedItems
          .filter((item) => selectedItemIds.indexOf(item.id) >= 0)
          .some((item) => item.discountMultiplier !== 0.5)
      ).toBe(false);
    });

    it('should NOT update priced item discount multiplier field for selected items where the item price is 0 when processing BulkUpdatePricedItemDiscountMultiplier action', () => {
      const selectedItemIds = ['id-1', 'id-2'];

      const state: SummaryState = <any>{
        summary: {
          pricedItems: [
            <any>{ id: 'id-1', netPrice: 10, discountMultiplier: 1.0, price: 10 },
            <any>{ id: 'id-2', netPrice: 10, discountMultiplier: 0.0, price: 0 },
          ],
        },
        summaryLoaded: true,
        selectedPricedItemIds: selectedItemIds,
      };
      summaryReducer(state, <any>{});

      const action = new BulkUpdatePricedItemDiscountMultiplier({ discountMultiplier: 0.5 });
      const currentState = summaryReducer(state, action);
      expect(currentState.summary.pricedItems[1].discountMultiplier).toBe(0.0);
    });

    it('should clear the list of selected items when processing BulkUpdatePricedItemDiscountMultiplier action', () => {
      const selectedItemIds = ['id-1', 'id-3'];

      const state: SummaryState = <any>{
        summary: {
          pricedItems: [
            <any>{ id: 'id-1', netPrice: 10, discountMultiplier: 1.0, price: 10 },
            <any>{ id: 'id-2', netPrice: 10, discountMultiplier: 1.0, price: 10 },
            <any>{ id: 'id-3', netPrice: 10, discountMultiplier: 1.0, price: 10 },
          ],
        },
        selectedPricedItemIds: selectedItemIds,
        summaryLoaded: true,
      };
      summaryReducer(state, <any>{});

      const action = new BulkUpdatePricedItemDiscountMultiplier({ discountMultiplier: 0.5 });
      const currentState = summaryReducer(state, action);
      expect(currentState.selectedPricedItemIds.length).toEqual(0);
    });

    it('should recalculate net price field when processing UpdatePricedItemDiscountMultiplier action', () => {
      const state: SummaryState = <any>{
        summary: { pricedItems: [<any>{ id: 'id', netPrice: 10, discountMultiplier: 1.0, price: 10 }] },
        summaryLoaded: true,
      };
      summaryReducer(state, <any>{});

      const action = new UpdatePricedItemDiscountMultiplier({ ids: ['id'], discountMultiplier: 0.5 });
      const currentState = summaryReducer(state, action);
      expect(currentState.summary.pricedItems.filter((item) => item.id === 'id')[0].netPrice).toBe(5);
    });

    it('should NOT recalculate the net price when updating the discount multiplier when the item price is 0', () => {
      const state: SummaryState = <any>{
        summary: { pricedItems: [<any>{ id: 'id', netPrice: 10, discountMultiplier: 1.0, price: 0 }] },
        summaryLoaded: true,
      };
      summaryReducer(state, <any>{});

      const action = new UpdatePricedItemDiscountMultiplier({ ids: ['id'], discountMultiplier: 0.5 });
      const currentState = summaryReducer(state, action);
      expect(currentState.summary.pricedItems[0].netPrice).toBe(10);
    });

    it('should update priced item net price field when processing UpdatePricedItemNetPrice action', () => {
      const state: SummaryState = <any>{
        summary: { pricedItems: [<any>{ id: 'id', netPrice: 10, discountMultiplier: 1.0, price: 10 }] },
        summaryLoaded: true,
      };
      summaryReducer(state, <any>{});

      const action = new UpdatePricedItemNetPrice({ ids: ['id'], netPrice: 5 });
      const currentState = summaryReducer(state, action);
      expect(currentState.summary.pricedItems.filter((item) => item.id === 'id')[0].netPrice).toBe(5);
    });

    it('should recalculate discount multiplier field when processing UpdatePricedItemNetPrice action', () => {
      const state: SummaryState = <any>{
        summary: { pricedItems: [<any>{ id: 'id', netPrice: 10, discountMultiplier: 1.0, price: 10 }] },
        summaryLoaded: true,
      };
      summaryReducer(state, <any>{});

      const action = new UpdatePricedItemNetPrice({ ids: ['id'], netPrice: 5 });
      const currentState = summaryReducer(state, action);
      expect(currentState.summary.pricedItems.filter((item) => item.id === 'id')[0].discountMultiplier).toBe(0.5);
    });

    it('should set the discount multiplier to 0 when updating the net price and the item price is 0', () => {
      const state = <any>{
        summary: { pricedItems: [<any>{ id: 'id', netPrice: 10, discountMultiplier: 1.0, price: 0 }] },
      };
      summaryReducer(state, <any>{});

      const action = new UpdatePricedItemNetPrice({ ids: ['id'], netPrice: 100 });
      const currentState = summaryReducer(state, action);
      expect(currentState.summary.pricedItems[0].discountMultiplier).toBe(0);
    });

    it('should update labor hours field when processing UpdatePricedItemLaborHours action', () => {
      const state: SummaryState = <any>{
        summary: { pricedItems: [<any>{ id: 'id', labourHours: 5 }] },
        summaryLoaded: true,
      };

      const action = new UpdatePricedItemLaborHours({ ids: ['id'], laborHours: 10 });
      const currentState = summaryReducer(state, action);
      expect(currentState.summary.pricedItems.filter((item) => item.id === 'id')[0].laborHours).toBe(10);
    });

    it('should set discountMultiplierManuallyChanged to true for selected rows when processing BulkUpdatePricedItemDiscountMultiplier action', () => {
      const selectedItemIds = ['id-1', 'id-3'];

      const state: SummaryState = <any>{
        summary: {
          pricedItems: [
            <any>{ id: 'id-1', netPrice: 10, discountMultiplier: 1.0, price: 10 },
            <any>{ id: 'id-2', netPrice: 10, discountMultiplier: 1.0, price: 10 },
            <any>{ id: 'id-3', netPrice: 10, discountMultiplier: 1.0, price: 10 },
          ],
        },
        summaryLoaded: true,
        selectedPricedItemIds: selectedItemIds,
      };
      summaryReducer(state, <any>{});

      const action = new BulkUpdatePricedItemDiscountMultiplier({ discountMultiplier: 0.5 });
      const currentState = summaryReducer(state, action);
      expect(currentState.summary.pricedItems).toEqual(<any>[
        jasmine.objectContaining({ id: 'id-1', discountMultiplierManuallyChanged: true }),
        jasmine.objectContaining({ id: 'id-2' }),
        jasmine.objectContaining({ id: 'id-3', discountMultiplierManuallyChanged: true }),
      ]);
    });

    it('should set reset netPriceManuallyChanged to false for selected rows when processing BulkUpdatePricedItemDiscountMultiplier action', () => {
      const selectedItemIds = ['id-1', 'id-3'];

      const state: SummaryState = <any>{
        summary: {
          pricedItems: [
            <any>{ id: 'id-1', netPrice: 10, discountMultiplier: 1.0, price: 10 },
            <any>{ id: 'id-2', netPrice: 10, discountMultiplier: 1.0, price: 10 },
            <any>{ id: 'id-3', netPrice: 10, discountMultiplier: 1.0, price: 10 },
          ],
        },
        selectedPricedItemIds: selectedItemIds,
        summaryLoaded: true,
      };
      summaryReducer(state, <any>{});

      const action = new BulkUpdatePricedItemDiscountMultiplier({ discountMultiplier: 0.5 });
      const currentState = summaryReducer(state, action);
      expect(currentState.summary.pricedItems).toEqual(<any>[
        jasmine.objectContaining({ id: 'id-1', netPriceManuallyChanged: false }),
        jasmine.objectContaining({ id: 'id-2' }),
        jasmine.objectContaining({ id: 'id-3', netPriceManuallyChanged: false }),
      ]);
    });

    it('should set discountMultiplierManuallyChanged to true when processing UpdatePricedItemDiscountMultiplier action', () => {
      const state: SummaryState = <any>{
        summary: { pricedItems: [<any>{ id: 'id', netPrice: 10, discountMultiplier: 1.0, price: 10 }] },
        summaryLoaded: true,
      };
      summaryReducer(state, <any>{});

      const action = new UpdatePricedItemDiscountMultiplier({ ids: ['id'], discountMultiplier: 0.5 });
      const currentState = summaryReducer(state, action);
      expect(currentState.summary.pricedItems).toEqual(<any>[
        jasmine.objectContaining({ id: 'id', discountMultiplierManuallyChanged: true }),
      ]);
    });

    it('should set netPriceManuallyChanged to false when processing UpdatePricedItemDiscountMultiplier action', () => {
      const state: SummaryState = <any>{
        summary: { pricedItems: [<any>{ id: 'id', netPrice: 10, discountMultiplier: 1.0, price: 10 }] },
        summaryLoaded: true,
      };
      summaryReducer(state, <any>{});

      const action = new UpdatePricedItemDiscountMultiplier({ ids: ['id'], discountMultiplier: 0.5 });
      const currentState = summaryReducer(state, action);
      expect(currentState.summary.pricedItems).toEqual(<any>[
        jasmine.objectContaining({ id: 'id', netPriceManuallyChanged: false }),
      ]);
    });

    it('should set netPriceManuallyChanged to true when processing UpdatePricedItemNetPrice action', () => {
      const state: SummaryState = <any>{
        summary: { pricedItems: [<any>{ id: 'id', netPrice: 10, discountMultiplier: 1.0, price: 10 }] },
        summaryLoaded: true,
      };
      summaryReducer(state, <any>{});

      const action = new UpdatePricedItemNetPrice({ ids: ['id'], netPrice: 5 });
      const currentState = summaryReducer(state, action);
      expect(currentState.summary.pricedItems).toEqual(<any>[
        jasmine.objectContaining({ id: 'id', netPriceManuallyChanged: true }),
      ]);
    });

    it('should set discountMultiplierManuallyChanged to false when processing UpdatePricedItemNetPrice action', () => {
      const state: SummaryState = <any>{
        summary: { pricedItems: [<any>{ id: 'id', netPrice: 10, discountMultiplier: 1.0, price: 10 }] },
        summaryLoaded: true,
      };
      summaryReducer(state, <any>{});

      const action = new UpdatePricedItemNetPrice({ ids: ['id'], netPrice: 5 });
      const currentState = summaryReducer(state, action);
      expect(currentState.summary.pricedItems).toEqual(<any>[
        jasmine.objectContaining({ id: 'id', discountMultiplierManuallyChanged: false }),
      ]);
    });

    it('should set laborHoursManuallyChanged to true when processing UpdatePricedItemLaborHours action', () => {
      const state: SummaryState = <any>{
        summary: { pricedItems: [<any>{ id: 'id', labourHours: 5 }] },
        summaryLoaded: true,
      };

      const action = new UpdatePricedItemLaborHours({ ids: ['id'], laborHours: 10 });
      const currentState = summaryReducer(state, action);

      expect(currentState.summary.pricedItems).toEqual(<any>[
        jasmine.objectContaining({ id: 'id', laborHoursManuallyChanged: true }),
      ]);
    });
  });

  it('should update the selected priced items when processing UpdatedSelectedPricedItems action', () => {
    const state: SummaryState = <any>{
      selectedPricedItems: ['item-1', 'item-3'],
      summaryLoaded: true,
    };

    const action = new UpdateSelectedPricedItems({ ids: ['item-2', 'item-4'] });
    const currentState = summaryReducer(state, action);
    expect(currentState.selectedPricedItemIds).toEqual(['item-2', 'item-4']);
  });

  it('should update vendor field when processing UpdatePricedItemVendor action', () => {
    const state: SummaryState = <any>{
      summary: { pricedItems: [<any>{ id: 'id', vendor: 'vendor0' }] },
      summaryLoaded: true,
    };

    const action = new UpdatePricedItemVendor({ ids: ['id'], vendor: 'vendor1' });
    const currentState = summaryReducer(state, action);
    expect(currentState.summary.pricedItems.filter((item) => item.id === 'id')[0].vendor).toBe('vendor1');
  });

  it('should not update vendor field when processing UpdatePricedItemVendor action and priced item is not found', () => {
    const state: SummaryState = <any>{
      summary: { pricedItems: [<any>{ id: 'id', vendor: 'vendor0' }] },
      summaryLoaded: true,
    };

    const action = new UpdatePricedItemVendor({ ids: ['invalid-id'], vendor: 'vendor1' });
    const currentState = summaryReducer(state, action);
    expect(currentState.summary.pricedItems.filter((item) => item.id === 'id')[0].vendor).not.toBe('vendor1');
  });

  it('should return the orginal state when an unknown action is received', () => {
    const originalState = { summary: {}, summaryLoaded: true };
    const action = {} as any;
    const result = summaryReducer(<any>originalState, action);
    expect(result).toBe(<any>originalState);
  });

  describe('Price Update actions', () => {
    it('ApplyPricingUpdate - should mark summary has as having pending price updates', () => {
      const state = <any>{
        summary: {},
      };

      const action = new ApplyPricingUpdate();
      const currentState = summaryReducer(state, action);
      expect(currentState.priceUpdateStatus).toEqual(PriceUpdateStatus.Pending);
    });

    it('ApplyPricingUpdateSuccess- should mark summary has having successfully updated prices', () => {
      const state = <any>{
        summary: {},
      };

      const action = new ApplyPricingUpdateSuccess('estimate-id');
      const currentState = summaryReducer(state, action);
      expect(currentState.priceUpdateStatus).toEqual(PriceUpdateStatus.Success);
    });

    it('ApplyPricingUpdateError - should mark summary as having failed price updates', () => {
      const state = <any>{
        summary: {},
      };

      const action = new ApplyPricingUpdateError('error');
      const currentState = summaryReducer(state, action);
      expect(currentState.priceUpdateStatus).toEqual(PriceUpdateStatus.Failed);
    });
  });

  it('ROUTER_NAVIGATED - should set priceUpdateStatus to PriceUpdateStatus.Undefined after navigation', () => {
    const state = <any>{
      priceUpdateStatus: PriceUpdateStatus.Success,
    };

    const currentState = summaryReducer(state, { type: ROUTER_NAVIGATED, payload: undefined });
    expect(currentState.priceUpdateStatus).toEqual(PriceUpdateStatus.Undefined);
  });

  it('ROUTER_NAVIGATED - should not modify state if PriceUpdateStatus is already undefined', () => {
    const state = <any>{
      priceUpdateStatus: PriceUpdateStatus.Undefined,
    };

    const currentState = summaryReducer(state, { type: ROUTER_NAVIGATED, payload: undefined });
    expect(currentState).toBe(state);
  });

  it('should set summary and summaryLoaded on true on SummarySaved', () => {
    const previousState = <any>{
      summary: undefined,
      summaryLoaded: false,
    };
    const action = new SummarySaved(<any>{ pricedItems: [<any>{ id: 'id', labourHours: 5 }] });
    const result = summaryReducer(previousState, action);

    expect(result.summary).toEqual(<any>{ pricedItems: [<any>{ id: 'id', labourHours: 5 }] });
    expect(result.summaryLoaded).toEqual(true);
  });

  it('should set summaryLoaded on false on SaveAndRefreshPage', () => {
    const previousState = <any>{
      summaryLoaded: true,
    };
    const action = new SaveAndRefreshPage();
    const result = summaryReducer(previousState, action);

    expect(result.summaryLoaded).toEqual(false);
  });

  it('should set summary and summaryLoaded on true on RequestVendorQuoteSent', () => {
    const previousState = <any>{
      summary: undefined,
      summaryLoaded: false,
    };
    const action = new RequestVendorQuoteSent(<any>{ pricedItems: [<any>{ id: 'id', labourHours: 5 }] });
    const result = summaryReducer(previousState, action);

    expect(result.summary).toEqual(<any>{ pricedItems: [<any>{ id: 'id', labourHours: 5 }] });
    expect(result.summaryLoaded).toEqual(true);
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
        const result: SummaryState = summaryReducer(initialState, action);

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
            priceLaborUnit: 1,
            priceLaborUnitDisplayValue: '1',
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
          priceLaborUnit: 1,
          priceLaborUnitDisplayValue: '1',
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
          priceLaborUnit: 1,
          priceLaborUnitDisplayValue: '1',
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
    it('should update the summary grid state as not loaded on summary load', () => {
      const previousState = <any>{
        summaryGridLoaded: true,
      };
      const action = new LoadSummary();
      const result = summaryReducer(previousState, action);
      expect(result.summaryGridLoaded).toBeFalsy();
    });

    it('should reset the summary grid filters on summary load', () => {
      const previousState = <any>{
        filterMissingLaborItems: true,
        filterMissingPriceItems: true,
        filterPricingUpdateItems: true
      };
      const action = new LoadSummary();
      const result = summaryReducer(previousState, action);
      
      expect(result.filterMissingLaborItems).toBeFalsy();
      expect(result.filterMissingPriceItems).toBeFalsy();
      expect(result.filterPricingUpdateItems).toBeFalsy();
    });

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

  describe("ClearNotificationsFilter", () => {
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
  })
});
