import {
  ComputedNewPricesAssemblyLineItems,
  ComputedNewPricesForEstimateLineItems,
  EstimateLineItemsRetrieved,
  NewPricesRetrieved,
  PricingUpdateCompleted,
  SummaryAction,
  SummaryActionTypes,
} from './summary.actions';
import { ROUTER_NAVIGATED, RouterNavigatedAction } from '@ngrx/router-store';
import { SummaryNotification } from '../models/summary-notification-model';
import { EstimateLineItemPriceUpdate } from '../models/estimate-line-item-price-update.model';
import { ReplacedItemDetail } from '../models/replaced-item-detail.model';

export const SUMMARY_FEATURE_KEY = 'summary';

export interface SummaryState {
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
  replacedItemDetails: ReplacedItemDetail[];
  selectedReplacedItemDetail: ReplacedItemDetail;
  pricingUpdateStatus: { progress: number; progressText: string };
}

export interface SummaryPartialState {
  readonly [SUMMARY_FEATURE_KEY]: SummaryState;
}

export const initialState: SummaryState = {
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
  replacedItemDetails: [],
  selectedReplacedItemDetail: null,
  pricingUpdateStatus: undefined,
};

export function summaryReducer(
  state: SummaryState = initialState,
  action: SummaryAction | RouterNavigatedAction
): SummaryState {
  switch (action.type) {
    case SummaryActionTypes.ManufacturerPricingUpdate: {
      state = {
        ...state,
        pricingUpdateStatus: { progress: 0, progressText: '' },
      };
      break;
    }

    case SummaryActionTypes.EstimateLineItemsRetrieved: {
      state = {
        ...state,
        pricingUpdateStatus: {
          progress: 20,
          progressText: EstimateLineItemsRetrieved.name,
        },
      };
      break;
    }

    case SummaryActionTypes.NewPricesRetrieved: {
      state = {
        ...state,
        pricingUpdateStatus: { progress: 40, progressText: NewPricesRetrieved.name },
      };
      break;
    }

    case SummaryActionTypes.ComputedNewPricesForEstimateLineItems: {
      state = {
        ...state,
        pricingUpdateStatus: {
          progress: 60,
          progressText: ComputedNewPricesForEstimateLineItems.name,
        },
      };
      break;
    }

    case SummaryActionTypes.ComputedNewPricesAssemblyLineItems: {
      state = {
        ...state,
        pricingUpdateStatus: {
          progress: 80,
          progressText: ComputedNewPricesAssemblyLineItems.name,
        },
      };
      break;
    }

    case SummaryActionTypes.PricingUpdateCompleted: {
      state = {
        ...state,
        pricingUpdateStatus: {
          progress: 100,
          progressText: PricingUpdateCompleted.name,
        },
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

    case SummaryActionTypes.AlternateItemSelected: {
      state = {
        ...state,
        selectedReplacedItemDetail: null,
      };
      break;
    }

    case SummaryActionTypes.GetReplacedItemDetailSuccess: {
      state = {
        ...state,
        replacedItemDetails: action.isNew
          ? [...state.replacedItemDetails, action.replacedItemDetail]
          : [...state.replacedItemDetails],
        selectedReplacedItemDetail: action.replacedItemDetail,
      };
      break;
    }

    case ROUTER_NAVIGATED: {
      state = {
        ...state,
        summaryGridLoaded: false,
        summaryNotificationLoaded: false,
        filterMissingLaborItems: false,
        filterMissingPriceItems: false,
        filterPricingUpdateItems: false,
        replacedItemDetails: [],
        selectedReplacedItemDetail: null,
      };
      break;
    }
  }
  return state;
}
