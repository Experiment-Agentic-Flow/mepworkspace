import { EstimateLineItem, EstimateLineItemBreakdown, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';

export const ESTIMATETAKEOFF_FEATURE_KEY = 'estimateTakeoff';

export interface EstimateTakeoffState {
  activated: boolean; // has the EstimateTakeoff been activated
  isAddTakeoffSliderOpened: boolean;
  selectedEstimateLineItem: EstimateLineItem;
  isEstimateItemCreated: boolean;
  isEstimateItemQuantityUpdated: boolean;
  isEstimateItemDeleted: boolean;
  isEstimateItemError: boolean;
  drawingBreakdowns: EstimateLineItemBreakdown[];
  systemBreakdowns: EstimateLineItemBreakdown[];
  totalLabor: number;
  totalPrice: number;
  wbsBreakdowns: EstimateLineItemBreakdown[];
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
  isEstimateItemQuantityUpdated: false,
  isEstimateItemDeleted: false,
  isEstimateItemError: false,
  drawingBreakdowns: [],
  systemBreakdowns: [],
  totalLabor: 0,
  totalPrice: 0,
  wbsBreakdowns: []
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
    case EstimateTakeoffActions.setSelectedLineItem.type: {
      state = {
        ...state,
        selectedEstimateLineItem: action.item,
      };
      break;
    }
    case EstimateTakeoffActions.clearSelectedLineItem.type: {
      state = {
        ...state,
        selectedEstimateLineItem: undefined,
      };
      break;
    }
    case EstimateTakeoffActions.setSelectedLineItemMeasureType.type: {
      state = {
        ...state,
        selectedEstimateLineItem: {
          ...state.selectedEstimateLineItem,
          measureType: action.measureType as ItemMeasureType,
        },
      };
      break;
    }
    case EstimateTakeoffActions.createLineItem.type: {
      state = {
        ...state,
        isEstimateItemCreated: false,
        isEstimateItemError: false,
      };
      break;
    }
    case EstimateTakeoffActions.createLineItemSuccess.type: {
      state = {
        ...state,
        selectedEstimateLineItem: undefined,
        isAddTakeoffSliderOpened: false,
        isEstimateItemCreated: true,
      };
      break;
    }
    case EstimateTakeoffActions.updateLineItemQuantity.type: {
      state = {
        ...state,
        isEstimateItemQuantityUpdated: false,
        isEstimateItemError: false,
      };
      break;
    }
    case EstimateTakeoffActions.updateLineItemQuantitySuccess.type: {
      state = {
        ...state,
        isEstimateItemQuantityUpdated: true,
      };
      break;
    }
    case EstimateTakeoffActions.deleteLineItem.type: {
      state = {
        ...state,
        isEstimateItemDeleted: false,
        isEstimateItemError: false,
      };
      break;
    }
    case EstimateTakeoffActions.deleteLineItemSuccess.type: {
      state = {
        ...state,
        isEstimateItemDeleted: true,
      };
      break;
    }
    case EstimateTakeoffActions.estimateTakeoffError.type: {
      state = {
        ...state,
        selectedEstimateLineItem: { ...state.selectedEstimateLineItem, quantity: undefined },
        isEstimateItemError: true,
      };
      break;
    }
    case EstimateTakeoffActions.updateSelectedLineItemQuantity.type: {
      state = {
        ...state,
        selectedEstimateLineItem: {
          ...state.selectedEstimateLineItem,
          quantity: action.quantity,
        },
      };
      if (action.quantity === 0) {
        state.selectedEstimateLineItem.priceTotal = 0;
        state.selectedEstimateLineItem.laborTotal = 0;
      }
      break;
    }
    case EstimateTakeoffActions.assemblyQuantityChangedCalculationSuccess.type: {
      state = {
        ...state,
        selectedEstimateLineItem: {
          ...state.selectedEstimateLineItem,
          unitPrice: action.calculated.unitPrice,
          labor: action.calculated.unitLabor,
          priceTotal: action.calculated.totalPrice,
          laborTotal: action.calculated.totalLabor,
        },
      };
      break;
    }
    case EstimateTakeoffActions.loadTotalLaborFromEstimateLineItemSuccess.type: {
      state = {
        ...state,
        totalLabor: action.labor
      };
      break;
    }
    case EstimateTakeoffActions.loadTotalPriceFromEstimateLineItemSuccess.type: {
      state = {
        ...state,
         totalPrice: action.price
      };
      break;
    }
    case EstimateTakeoffActions.loadLaborDetailFromEstimateLineItemSuccess.type: {
      state = {
        ...state,
        drawingBreakdowns: action.breakdowns.item1,
        wbsBreakdowns: action.breakdowns.item2
      };
      break;
    }
    case EstimateTakeoffActions.graphicalQuantityChanged.type: {
      state = {
        ...state,
        selectedEstimateLineItem: {
          ...state.selectedEstimateLineItem,
          priceTotal: action.priceLaborQuantity.totalPrice,
          laborTotal: action.priceLaborQuantity.totalLabor,
        },
      };
      break;
    }
  }
  return state;
}
