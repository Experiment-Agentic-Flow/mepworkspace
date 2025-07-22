import { ContentItemSize } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import { AuditTrailExpandedRowDetails } from '../models/audit-trail-expanded-row-details';

export const ESTIMATETAKEOFF_FEATURE_KEY = 'estimateTakeoff';

export interface EstimateTakeoffState {
  isAuditTrailLoaded: boolean;
  selectedEstimateLineItem: EstimateLineItem; // it's used when an item is selected after search
  isEstimateItemCreated: boolean;
  isEstimateItemQuantityUpdated: boolean;
  isEstimateItemDeleted: boolean;
  isDuplicatedSuccessfully: boolean;
  isEstimateItemError: boolean;
  availableLineItemSizes: ContentItemSize[];
  isLineItemDescriptionUniqueError: boolean;
  isLineItemsQuantitiesUpdated: boolean;
  isEstimateItemReplaced: boolean;
  auditTrailExpandedRowDetails: AuditTrailExpandedRowDetails[];
  isUpdatedWbsSuccessfully: boolean; // used to track if WBS is updated successfully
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
  isDuplicatedSuccessfully: false,
  isEstimateItemError: false,
  availableLineItemSizes: [],
  isLineItemDescriptionUniqueError: false,
  isAuditTrailLoaded: false,
  isLineItemsQuantitiesUpdated: false,
  isEstimateItemReplaced: false,
  auditTrailExpandedRowDetails: [],
  isUpdatedWbsSuccessfully: false,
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
    case EstimateTakeoffActions.editAssemblySuccess.type:{
      const auditTrailExpandedDetails = [...state.auditTrailExpandedRowDetails];
      const index = auditTrailExpandedDetails.findIndex((item) => item.lineItemId === action.assembly.id);
      if (index > -1) {
        const updatedAssemblyDetails = { ...auditTrailExpandedDetails[index], rowUpdated: true };
        auditTrailExpandedDetails.splice(index,1,updatedAssemblyDetails);
      }
      state = {
        ...state,
        selectedEstimateLineItem: undefined,
        availableLineItemSizes: [],
        isEstimateItemCreated: true,
        isLineItemDescriptionUniqueError: false,
        auditTrailExpandedRowDetails: auditTrailExpandedDetails,
      };
      break;
    }
    case EstimateTakeoffActions.duplicateEstimateLineItems.type: {
      state = {
        ...state,
        isDuplicatedSuccessfully: false,
        isEstimateItemError: false,
      };
      break;
    }
    case EstimateTakeoffActions.duplicateEstimateLineItemsSuccess.type: {
      state = {
        ...state,
        selectedEstimateLineItem: undefined,
        isDuplicatedSuccessfully: true,
        isEstimateItemError: false,
      };
      break;
    }
    case EstimateTakeoffActions.resetIsDuplicatedSuccessfully.type: {
      state = {
        ...state,
        isDuplicatedSuccessfully: false,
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
    case EstimateTakeoffActions.auditTrailRowUpdated.type: {
      const auditTrailExpandedDetails = [...state.auditTrailExpandedRowDetails];
      const index = auditTrailExpandedDetails.findIndex((item) => item.lineItemId === action.lineItemId);
      if (index > -1) {
        const updatedAssemblyDetails = { ...auditTrailExpandedDetails[index], rowUpdated: true };
        auditTrailExpandedDetails.splice(index,1,updatedAssemblyDetails);
      }

      state = {
        ...state,
        auditTrailExpandedRowDetails: auditTrailExpandedDetails,
      };
      break;
    }
    case EstimateTakeoffActions.clearAuditTrailExpandedRowDetails.type: {
      state = {
        ...state,
        auditTrailExpandedRowDetails: [],
      };
      break;
    }
    case EstimateTakeoffActions.expandedRowItemDetailsLoaded.type: {
      const auditTrailExpandedDetails = [...state.auditTrailExpandedRowDetails];
      const lineItemDetails =  {} as AuditTrailExpandedRowDetails;
      lineItemDetails.lineItemId = action.rowId;
      lineItemDetails.lineItems = action.items;
      lineItemDetails.rowUpdated = false;
      lineItemDetails.selectedWbsCategoryName = action.selectedWbsCategoryName;
      const index = auditTrailExpandedDetails.findIndex((item) => item.lineItemId === action.rowId);
      if (index === -1) {
        auditTrailExpandedDetails.push(lineItemDetails);
      }
      else{
        auditTrailExpandedDetails.splice(index,1,lineItemDetails);
      }
      state = {
        ...state,
        auditTrailExpandedRowDetails: auditTrailExpandedDetails,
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
        //Temporarily fix for HON-31174 issue
        isLineItemsQuantitiesUpdated: false,
      };
      break;
    }
    case EstimateTakeoffActions.updateLineItemsQuantities.type: {
      state = {
        ...state,
        isLineItemsQuantitiesUpdated: false,
        isEstimateItemError: false,
      };
      break;
    }
    case EstimateTakeoffActions.updateLineItemsQuantitiesSuccess.type: {
      const auditTrailExpandedDetails = [...state.auditTrailExpandedRowDetails];

      // Handle array of line item IDs
      const lineItemIds = Array.isArray(action.lineItemId) ? action.lineItemId : [action.lineItemId];

      lineItemIds.forEach((lineItemId) => {
        const index = auditTrailExpandedDetails.findIndex((item) => item.lineItemId === lineItemId);
        if (index > -1) {
          const updatedAssemblyDetails = { ...auditTrailExpandedDetails[index], rowUpdated: true };
          auditTrailExpandedDetails.splice(index, 1, updatedAssemblyDetails);
        } else {
          // Check if part of a typical
          auditTrailExpandedDetails.forEach((item, itemIndex) => {
            if (item.lineItems.some((lineItem) => lineItem.id === lineItemId)) {
              const updatedAssemblyDetails = { ...auditTrailExpandedDetails[itemIndex], rowUpdated: true };
              auditTrailExpandedDetails.splice(itemIndex, 1, updatedAssemblyDetails);
            }
          });
        }
      });

      state = {
        ...state,
        isLineItemsQuantitiesUpdated: true,
        auditTrailExpandedRowDetails: auditTrailExpandedDetails,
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
    case EstimateTakeoffActions.updateEstimateLineItemsWbs.type: {
      state = {
        ...state,
        isUpdatedWbsSuccessfully: false,
        isEstimateItemError: false,
      };
      break;
    }
    case EstimateTakeoffActions.updateEstimateLineItemsWbsSuccess.type: {
      state = {
        ...state,
        selectedEstimateLineItem: undefined,
        isUpdatedWbsSuccessfully: true,
        isEstimateItemError: false,
      };
      break;
    }
    case EstimateTakeoffActions.resetIsUpdatedWbsSuccessfully.type: {
      state = {
        ...state,
        isUpdatedWbsSuccessfully: false,
      };
      break;
    }
  }
  return state;
}
