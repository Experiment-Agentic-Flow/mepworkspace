import { ContentItemSize } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';

export const ESTIMATETAKEOFF_FEATURE_KEY = 'estimateTakeoff';

export interface EstimateTakeoffState {
  isAuditTrailLoaded: boolean;
  selectedEstimateLineItem: EstimateLineItem; // it's used when an item is selected after search
  isEstimateItemCreated: boolean;
  isEstimateItemQuantityUpdated: boolean;
  isEstimateItemDeleted: boolean;
  isEstimateItemDuplicated: boolean;
  isEstimateItemError: boolean;
  availableLineItemSizes: ContentItemSize[];
  isLineItemDescriptionUniqueError: boolean;
  isLineItemQuantitiesUpdated: boolean;
  isEstimateItemReplaced: boolean;
  selectedItems: EstimateLineItem[];
  selectedTypical: { id: string; name: string };
  deselectedItems: EstimateLineItem[];
}

export interface EstimateTakeoffPartialState {
  readonly [ESTIMATETAKEOFF_FEATURE_KEY]: EstimateTakeoffState;
}

export const initialState: EstimateTakeoffState = {
  // set initial required properties
  selectedEstimateLineItem: undefined,
  isEstimateItemCreated: false,
  isEstimateItemQuantityUpdated: false,
  isEstimateItemDeleted: false,
  isEstimateItemDuplicated: false,
  isEstimateItemError: false,
  availableLineItemSizes: [],
  isLineItemDescriptionUniqueError: false,
  isAuditTrailLoaded: false,
  isLineItemQuantitiesUpdated: false,
  isEstimateItemReplaced: false,
  selectedItems: [],
  selectedTypical: undefined,
  deselectedItems: [],
};

export function estimatesTakeoffReducer(
  state: EstimateTakeoffState = initialState,
  action: EstimateTakeoffActions.EstimateTakeoffActionsUnion
): EstimateTakeoffState {
  switch (action.type) {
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
        availableLineItemSizes: [],
        isEstimateItemReplaced: false,
      };
      break;
    }
    case EstimateTakeoffActions.createAssembly.type:
    case EstimateTakeoffActions.createLineItem.type: {
      state = {
        ...state,
        isEstimateItemCreated: false,
        isEstimateItemError: false,
      };
      break;
    }
    case EstimateTakeoffActions.saveLineItemsSuccess.type:
    case EstimateTakeoffActions.createAssemblySuccess.type:
    case EstimateTakeoffActions.editAssemblySuccess.type:
    case EstimateTakeoffActions.createLineItemSuccess.type: {
      state = {
        ...state,
        selectedEstimateLineItem: undefined,
        availableLineItemSizes: [],
        isEstimateItemCreated: true,
        isLineItemDescriptionUniqueError: false,
      };
      break;
    }
    case EstimateTakeoffActions.duplicateAssembly.type: {
      state = {
        ...state,
        isEstimateItemDuplicated: false,
        isEstimateItemError: false,
      };
      break;
    }
    case EstimateTakeoffActions.duplicateAssemblySuccess.type: {
      state = {
        ...state,
        selectedEstimateLineItem: undefined,
        isEstimateItemDuplicated: true,
        isEstimateItemError: false,
      };
      break;
    }
    case EstimateTakeoffActions.duplicateEstimateLineItem.type: {
      state = {
        ...state,
        isEstimateItemDuplicated: false,
        isEstimateItemError: false,
      };
      break;
    }
    case EstimateTakeoffActions.duplicateEstimateLineItemSuccess.type: {
      state = {
        ...state,
        selectedEstimateLineItem: undefined,
        isEstimateItemDuplicated: true,
        isEstimateItemError: false,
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
        isAuditTrailLoaded: false,
      };
      break;
    }
    case EstimateTakeoffActions.estimateTakeoffError.type: {
      state = {
        ...state,
        selectedEstimateLineItem: { ...state.selectedEstimateLineItem, quantity: undefined },
        isEstimateItemError: true,
        isEstimateItemCreated: false,
      };
      break;
    }
    case EstimateTakeoffActions.saveTakeoffError.type: {
      state = {
        ...state,
        isEstimateItemError: true,
        isEstimateItemCreated: false,
      };
      break;
    }
    case EstimateTakeoffActions.setAvailableLineItemSizes.type: {
      state = {
        ...state,
        availableLineItemSizes: action.sizes,
      };
      break;
    }
    case EstimateTakeoffActions.setSelectedLineItemSize.type: {
      const size = state.availableLineItemSizes.find((size) => size.size === action.size);
      state = {
        ...state,
        selectedEstimateLineItem: {
          ...state.selectedEstimateLineItem,
          sizeString: size.size,
          labor: size.laborHours,
          unitPrice: size.unitPrice,
        },
      };
      break;
    }
    case EstimateTakeoffActions.setIsLineItemDescriptionUniqueError.type: {
      state = {
        ...state,
        isLineItemDescriptionUniqueError: action.isError,
        isEstimateItemError: action.isError,
        isEstimateItemCreated: false,
      };
      break;
    }
    case EstimateTakeoffActions.resetIsAuditTrailLoaded.type: {
      state = {
        ...state,
        isAuditTrailLoaded: false,
      };
      break;
    }
    case EstimateTakeoffActions.auditTrailLoadedSuccess.type: {
      state = {
        ...state,
        isAuditTrailLoaded: true,
      };
      break;
    }
    case EstimateTakeoffActions.updateLineItemQuantities.type: {
      state = {
        ...state,
        isLineItemQuantitiesUpdated: false,
        isEstimateItemError: false,
      };
      break;
    }
    case EstimateTakeoffActions.updateLineItemQuantitiesSuccess.type: {
      state = {
        ...state,
        isLineItemQuantitiesUpdated: true,
      };
      break;
    }
    case EstimateTakeoffActions.replaceEstimateLineItem.type: {
      state = {
        ...state,
        isEstimateItemReplaced: false,
        isEstimateItemError: false,
      };
      break;
    }
    case EstimateTakeoffActions.replaceEstimateLineItemSuccess.type: {
      state = {
        ...state,
        selectedEstimateLineItem: undefined,
        isEstimateItemReplaced: true,
        isEstimateItemError: false,
      };
      break;
    }
    case EstimateTakeoffActions.setSelectedItems.type: {
      state = {
        ...state,
        selectedItems: action.items,
        selectedTypical: undefined,
      };
      break;
    }
    case EstimateTakeoffActions.setSelectedTypical.type: {
      state = {
        ...state,
        selectedTypical: action.selectedTypical,
      };
      break;
    }
    case EstimateTakeoffActions.setDeselectedItems.type: {
      state = {
        ...state,
        deselectedItems: action.items,
      };
      break;
    }
  }
  return state;
}
