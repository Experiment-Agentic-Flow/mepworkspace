import { SummaryAction, SummaryActionTypes } from './summary.actions';
import { PricedItem } from '../models/priced-item.model';
import { TakeoffSummary } from '../models/takeoff-summary.model';
import { PriceUpdateStatus } from '../models/price-update-status.enum';
import { RouterNavigatedAction, ROUTER_NAVIGATED } from '@ngrx/router-store';
import { SummaryNotification } from '../models/summary-notification-model';
import { EstimateLineItemPriceUpdate } from '../models/estimate-line-item-price-update.model';

export const SUMMARY_FEATURE_KEY = 'summary';

export type UpdatablePropertyNames =
  | 'netPrice'
  | 'netPriceManuallyChanged'
  | 'discountMultiplier'
  | 'discountMultiplierManuallyChanged'
  | 'laborHours'
  | 'laborHoursManuallyChanged'
  | 'vendor';
export type PricedItemUpdatableProperties = keyof Pick<PricedItem, UpdatablePropertyNames>;

interface UpdateItem {
  property: PricedItemUpdatableProperties;
  value: any;
}

interface Update {
  id: any;
  updateItems: UpdateItem[];
}

export interface SummaryState {
  summary: TakeoffSummary;
  selectedPricedItemIds: string[];
  summaryLoaded: boolean;
  error?: any;
  priceUpdateStatus: PriceUpdateStatus;
  summaryGridLoaded: boolean;
  summaryNotificationLoaded: boolean;
  summaryNotification: SummaryNotification;
  priceUpdateEstimateLineItems: EstimateLineItemPriceUpdate[];
  priceUpdateEstimateLineItemsLoaded: boolean;
  priceUpdateEstimateLineItemsInProgress: boolean;
  priceUpdateEstimateLineItemsCompleted: boolean;
  filterPricingUpdateItems: boolean;
  filterMissingPriceItems: boolean;
  filterMissingLaborItems: boolean;
}

export interface SummaryPartialState {
  readonly [SUMMARY_FEATURE_KEY]: SummaryState;
}

export const initialState: SummaryState = {
  summary: null,
  summaryLoaded: false,
  selectedPricedItemIds: [],
  priceUpdateStatus: PriceUpdateStatus.Undefined,
  summaryGridLoaded: undefined,
  summaryNotificationLoaded: false,
  summaryNotification: null,
  priceUpdateEstimateLineItems: [],
  priceUpdateEstimateLineItemsLoaded: false,
  priceUpdateEstimateLineItemsInProgress: false,
  priceUpdateEstimateLineItemsCompleted: false,
  filterPricingUpdateItems: false,
  filterMissingPriceItems: false,
  filterMissingLaborItems: false,
};

export function summaryReducer(
  state: SummaryState = initialState,
  action: SummaryAction | RouterNavigatedAction
): SummaryState {
  switch (action.type) {
    case SummaryActionTypes.SaveAndRefreshPage:
    case SummaryActionTypes.LoadSummary: {
      state = {
        ...state,
        summaryLoaded: false,
        summaryGridLoaded: false,
        filterMissingLaborItems: false,
        filterMissingPriceItems: false,
        filterPricingUpdateItems: false,
      };
      break;
    }
    case SummaryActionTypes.RequestVendorQuoteSent: {
      state = {
        ...state,
        summary: action.payload,
        summaryLoaded: true,
      };
      break;
    }
    case SummaryActionTypes.SummaryLoaded: {
      state = {
        ...state,
        summary: action.summary,
        selectedPricedItemIds: [],
        summaryLoaded: true,
      };
      break;
    }
    case SummaryActionTypes.SummarySaved: {
      state = {
        ...state,
        summary: action.payload,
        summaryLoaded: true,
      };
      break;
    }

    case SummaryActionTypes.BulkUpdatePricedItemDiscountMultiplier: {
      const items = state.summary.pricedItems.filter((item) => {
        // Rolled up items have concatenated priced item id's, flattening before evaluating.
        return (
          state.selectedPricedItemIds.reduce((a, b) => a.concat(b.split(',')), []).indexOf(item.id) >= 0 &&
          item.price > 0
        );
      });

      const update = getDiscountMultiplierUpdate(items, action.payload.discountMultiplier);

      state = {
        ...state,
        summary: {
          ...state.summary,
          pricedItems: setProperties(state.summary.pricedItems, update),
        },
        selectedPricedItemIds: [],
      };
      break;
    }

    case SummaryActionTypes.UpdatePricedItemDiscountMultiplier: {
      const items = state.summary.pricedItems.filter((i) => action.payload.ids.includes(i.id) && i.price > 0);
      const updates = getDiscountMultiplierUpdate(items, action.payload.discountMultiplier);

      state = {
        ...state,
        summary: { ...state.summary, pricedItems: setProperties(state.summary.pricedItems, updates) },
      };

      break;
    }

    case SummaryActionTypes.UpdatePricedItemNetPrice: {
      const updates = [];
      action.payload.ids.forEach((updateId) => {
        const item = state.summary.pricedItems.find((existing) => existing.id === updateId);
        if (item) {
          updates.push({
            id: item.id,
            updateItems: [
              {
                property: 'netPrice',
                value: action.payload.netPrice,
              },
              {
                property: 'discountMultiplier',
                value: item.price === 0 ? 0 : action.payload.netPrice / item.price,
              },
              {
                property: 'netPriceManuallyChanged',
                value: true,
              },
              {
                property: 'discountMultiplierManuallyChanged',
                value: false,
              },
            ],
          });
        }
      });

      state = {
        ...state,
        summary: { ...state.summary, pricedItems: setProperties(state.summary.pricedItems, updates) },
      };

      break;
    }

    case SummaryActionTypes.UpdatePricedItemLaborHours: {
      const updates = [];
      action.payload.ids.forEach((updateId) => {
        const item = state.summary.pricedItems.find((existing) => existing.id === updateId);
        if (item) {
          updates.push({
            id: item.id,
            updateItems: [
              {
                property: 'laborHours',
                value: action.payload.laborHours,
              },
              {
                property: 'laborHoursManuallyChanged',
                value: true,
              },
            ],
          });
        }
      });

      state = {
        ...state,
        summary: { ...state.summary, pricedItems: setProperties(state.summary.pricedItems, updates) },
      };

      break;
    }

    case SummaryActionTypes.UpdatePricedItemVendor: {
      const updates = [];
      action.payload.ids.forEach((updateId) => {
        const index = state.summary.pricedItems.findIndex((existing) => existing.id === updateId);
        if (index !== -1) {
          updates.push({
            id: state.summary.pricedItems[index].id,
            updateItems: [
              {
                property: 'vendor',
                value: action.payload.vendor,
              },
            ],
          });
        }
      });

      state = {
        ...state,
        summary: { ...state.summary, pricedItems: setProperties(state.summary.pricedItems, updates) },
      };
      break;
    }
    case SummaryActionTypes.UpdateSelectedPricedItems: {
      state = {
        ...state,
        selectedPricedItemIds: [...action.payload.ids],
      };
      break;
    }
    case SummaryActionTypes.ApplyPricingUpdate: {
      state = {
        ...state,
        priceUpdateStatus: PriceUpdateStatus.Pending,
      };
      break;
    }
    case SummaryActionTypes.ApplyPricingUpdateSuccess: {
      state = {
        ...state,
        priceUpdateStatus: PriceUpdateStatus.Success,
      };
      break;
    }
    case SummaryActionTypes.ApplyPricingUpdateError: {
      state = {
        ...state,
        priceUpdateStatus: PriceUpdateStatus.Failed,
      };
      break;
    }

    case SummaryActionTypes.SummaryGridLoadSuccess: {
      state = {
        ...state,
        summaryGridLoaded: true,
      };
      break;
    }

    case SummaryActionTypes.LoadSummaryNotification: {
      state = {
        ...state,
        summaryNotificationLoaded: false,
      };
      break;
    }

    case SummaryActionTypes.SummaryNotificationLoaded: {
      state = {
        ...state,
        summaryNotification: action.payload,
        summaryNotificationLoaded: true,
        filterMissingLaborItems: state.filterMissingLaborItems && action.payload.missingLaborCount > 0,
        filterMissingPriceItems: state.filterMissingPriceItems && action.payload.missingNetPriceCount > 0,
      };
      break;
    }

    case SummaryActionTypes.SummaryNotificationError: {
      state = {
        ...state,
        summaryNotification: null,
        summaryNotificationLoaded: false,
      };
      break;
    }

    case SummaryActionTypes.CheckingPriceUpdateForEstimateLineItems: {
      state = {
        ...state,
        priceUpdateEstimateLineItemsLoaded: false,
        priceUpdateEstimateLineItems: [],
        priceUpdateEstimateLineItemsInProgress: false,
        priceUpdateEstimateLineItemsCompleted: false,
      };
      break;
    }

    case SummaryActionTypes.PriceUpdateEstimateLineItemsLoaded: {
      state = {
        ...state,
        priceUpdateEstimateLineItems: [...action.payload],
        priceUpdateEstimateLineItemsLoaded: true,
      };
      break;
    }

    case SummaryActionTypes.ApplyPricingUpdateforEstimateLineItems: {
      state = {
        ...state,
        priceUpdateEstimateLineItemsInProgress: true,
        priceUpdateEstimateLineItemsCompleted: false,
      };
      break;
    }

    case SummaryActionTypes.ApplyPricingUpdateforEstimateLineItemsSuccess: {
      state = {
        ...state,
        priceUpdateEstimateLineItemsInProgress: false,
        priceUpdateEstimateLineItemsCompleted: true,
        priceUpdateEstimateLineItems: [],
        filterPricingUpdateItems: false,
        summaryGridLoaded: false,
      };
      break;
    }

    case SummaryActionTypes.ApplyPricingUpdateforEstimateLineItemsError: {
      state = {
        ...state,
        priceUpdateEstimateLineItemsInProgress: false,
        priceUpdateEstimateLineItemsCompleted: true,
      };
      break;
    }

    case SummaryActionTypes.FilterSummaryPricingUpdateItems: {
      state = {
        ...state,
        filterPricingUpdateItems: action.payload,
        filterMissingPriceItems: false,
        filterMissingLaborItems: false,
      };
      break;
    }

    case SummaryActionTypes.FilterSummaryMissingPriceItems: {
      state = {
        ...state,
        filterPricingUpdateItems: false,
        filterMissingPriceItems: action.payload,
        filterMissingLaborItems: false,
      };
      break;
    }

    case SummaryActionTypes.FilterSummaryMissingLaborItems: {
      state = {
        ...state,
        filterPricingUpdateItems: false,
        filterMissingPriceItems: false,
        filterMissingLaborItems: action.payload,
      };
      break;
    }

    case SummaryActionTypes.ClearNotificationsFilter: {
      state = {
        ...state,
        filterPricingUpdateItems: false,
        filterMissingPriceItems: false,
        filterMissingLaborItems: false,
      };
      break;
    }

    case ROUTER_NAVIGATED: {
      if (state.priceUpdateStatus !== PriceUpdateStatus.Undefined) {
        state = {
          ...state,
          priceUpdateStatus: PriceUpdateStatus.Undefined,
          summaryNotificationLoaded: false,
          filterMissingLaborItems: false,
          filterMissingPriceItems: false,
          filterPricingUpdateItems: false,
        };
      }
    }
  }
  return state;
}

function getDiscountMultiplierUpdate(items: PricedItem[], discountMultiplier: number): Update[] {
  const update: Update[] = [];

  items.forEach((item) => {
    update.push({
      id: item.id,
      updateItems: [
        {
          property: 'discountMultiplier',
          value: discountMultiplier,
        },
        {
          property: 'netPrice',
          value: item.price * discountMultiplier,
        },
        {
          property: 'discountMultiplierManuallyChanged',
          value: true,
        },
        {
          property: 'netPriceManuallyChanged',
          value: false,
        },
      ],
    });
  });

  return update;
}

function setProperties<T extends { id: any }>(items: T[], updates: Update[]): T[] {
  const updatesList = [...updates];
  updatesList.forEach((update) => {
    const index = items.findIndex((item) => item.id === update.id);
    const newItem = { ...items[index] };
    update.updateItems.forEach((updateItem) => {
      newItem[updateItem.property] = updateItem.value;
    });
    items[index] = newItem;
  });
  return [...items];
}
