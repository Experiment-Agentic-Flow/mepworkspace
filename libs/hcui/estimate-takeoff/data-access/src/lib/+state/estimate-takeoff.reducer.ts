import { EstimateLineItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';

export const ESTIMATETAKEOFF_FEATURE_KEY = 'estimateTakeoff';

export interface EstimateTakeoffState {
  activated: boolean; // has the EstimateTakeoff been activated
  isAddTakeoffSliderOpened: boolean;
  selectedEstimateLineItem: EstimateLineItem;
  isEstimateItemCreated: boolean;
  isEstimateItemError: boolean;
}

export interface EstimateTakeoffPartialState {
  readonly [ESTIMATETAKEOFF_FEATURE_KEY]: EstimateTakeoffState;
}

export const initialState: EstimateTakeoffState = {
  // set initial required properties
  activated: false,
  isAddTakeoffSliderOpened: false,
  selectedEstimateLineItem: undefined,
  isEstimateItemCreated: false,
  isEstimateItemError: false
};

export function estimatesTakeoffReducer(
  state: EstimateTakeoffState = initialState,
  action: EstimateTakeoffActions.EstimateTakeoffActionsUnion
): EstimateTakeoffState {
  switch (action.type) {
    case EstimateTakeoffActions.setActivateTakeoff.type: {
      state = {
        ...state,
        activated: action.activated,
      };
      break;
    }
    case EstimateTakeoffActions.toggleAddTakeoffItemSlider.type: {
      state = {
        ...state,
        isAddTakeoffSliderOpened: action.opened,
      };
      break;
    }
    case EstimateTakeoffActions.setSelectedEstimateLineItem.type: {
      state = {
        ...state,
        selectedEstimateLineItem: action.item,
      };
      break;
    }
    case EstimateTakeoffActions.resetSelectedEstimateLineItem.type: {
      state = {
        ...state,
        selectedEstimateLineItem: undefined,
      };
      break;
    }
    case EstimateTakeoffActions.setSelectedEstimateLineItemMeasureType.type: {
      state = {
        ...state,
        selectedEstimateLineItem: { ...state.selectedEstimateLineItem, measureType: action.measureType as ItemMeasureType }
      };
      break;
    }
    case EstimateTakeoffActions.createEstimateLineItem.type: {
      state = {
        ...state,
        isEstimateItemCreated: false,
        isEstimateItemError: false
      };
      break;
    }
    case EstimateTakeoffActions.createEstimateLineItemSuccess.type: {
      state = {
        ...state,
        selectedEstimateLineItem: undefined,
        isAddTakeoffSliderOpened: false,
        isEstimateItemCreated: true
      };
      break;
    }
    case EstimateTakeoffActions.estimateTakeoffError.type: {
      state = {
        ...state,
        selectedEstimateLineItem: { ... state.selectedEstimateLineItem, quantity: undefined },
        isEstimateItemError: true
      };
      break;
    }
    case EstimateTakeoffActions.takeoffQuantityChanged.type: {
      state = {
        ...state,
        selectedEstimateLineItem: {
          ...state.selectedEstimateLineItem,
          quantity: action.quantity,
        },
      };
      break;
    }
    case EstimateTakeoffActions.takeoffQuantityChangedCalculationSuccess.type: {
      state = {
        ...state,
        selectedEstimateLineItem: {
          ...state.selectedEstimateLineItem,
          unitPrice: action.response.unitPrice,
          labor: action.response.unitLabor,
          priceTotal: action.response.totalPrice,
          laborTotal: action.response.totalLabor,
        },
      };
      break;
    }
  }
  return state;
}
