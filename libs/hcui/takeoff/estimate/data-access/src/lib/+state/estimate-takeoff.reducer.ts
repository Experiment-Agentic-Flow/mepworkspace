import { ContentItemSize } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { AuditTrailExpandedRowDetails } from '../models/audit-trail-expanded-row-details';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';

export const ESTIMATETAKEOFF_FEATURE_KEY = 'estimateTakeoff';

export interface EstimateTakeoffState {
  isAuditTrailLoaded: boolean;
  selectedEstimateLineItem: EstimateLineItem; // it's used when an item is selected after search
  isEstimateItemCreated: boolean;
  isEstimateItemDeleted: boolean;
  isDuplicatedSuccessfully: boolean;
  isEstimateItemError: boolean;
  availableLineItemSizes: ContentItemSize[];
  isLineItemDescriptionUniqueError: boolean;
  isLineItemsQuantitiesUpdated: boolean;
  isEstimateItemReplaced: boolean;
  auditTrailExpandedRowDetails: AuditTrailExpandedRowDetails[];
  isUpdatedWbsSuccessfully: boolean; // used to track if WBS is updated successfully
  isAssemblyReplaced: boolean;
}

export interface EstimateTakeoffPartialState {
  readonly [ESTIMATETAKEOFF_FEATURE_KEY]: EstimateTakeoffState;
}

export const initialState: EstimateTakeoffState = {
  // set initial required properties
  selectedEstimateLineItem: undefined,
  isEstimateItemCreated: false,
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
  isAssemblyReplaced: false,
};

export function estimatesTakeoffReducer(
  state: EstimateTakeoffState = initialState,
  action: EstimateTakeoffActions.EstimateTakeoffActionsUnion | ReturnType<typeof CoreTakeoffAction.takeoffEditSuccess>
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
        isAssemblyReplaced: false,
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
    case CoreTakeoffAction.takeoffEditSuccess.type: {
      const expandedIndex = state.auditTrailExpandedRowDetails.findIndex((item) => item.parentLineItemId === action.id);
      let updatedAuditTrailExpandedDetails;
      if (expandedIndex > -1) {
        updatedAuditTrailExpandedDetails = [...state.auditTrailExpandedRowDetails];
        const updatedAssemblyDetails = { ...updatedAuditTrailExpandedDetails[expandedIndex], rowUpdated: true };
        updatedAuditTrailExpandedDetails.splice(expandedIndex, 1, updatedAssemblyDetails);
      }

      state = {
        ...state,
        auditTrailExpandedRowDetails: updatedAuditTrailExpandedDetails || state.auditTrailExpandedRowDetails,
        selectedEstimateLineItem: undefined,
      }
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
      const index = auditTrailExpandedDetails.findIndex((item) => item.parentLineItemId === action.lineItemId);
      if (index > -1) {
        const updatedAssemblyDetails = { ...auditTrailExpandedDetails[index], rowUpdated: true };
        auditTrailExpandedDetails.splice(index, 1, updatedAssemblyDetails);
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
      const expandedRowDetails = {} as AuditTrailExpandedRowDetails;
      expandedRowDetails.parentLineItemId = action.rowId;
      expandedRowDetails.lineItems = action.items;
      expandedRowDetails.rowUpdated = false;
      expandedRowDetails.selectedWbsCategoryName = action.selectedWbsCategoryName;
      const index = auditTrailExpandedDetails.findIndex((item) => item.parentLineItemId === action.rowId);
      if (index === -1) {
        auditTrailExpandedDetails.push(expandedRowDetails);
      } else {
        auditTrailExpandedDetails.splice(index, 1, expandedRowDetails);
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

      action.lineItemId.forEach((lineItemId) => {
        const index = auditTrailExpandedDetails.findIndex((item) => item.parentLineItemId === lineItemId);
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
        isAuditTrailLoaded: false,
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
      // Create new state with updated flags
      state = {
        ...state,
        selectedEstimateLineItem: undefined,
        isUpdatedWbsSuccessfully: true,
        isEstimateItemError: false,
        auditTrailExpandedRowDetails: updateExpandedAuditTrailDetailsForLineChange(
          state.auditTrailExpandedRowDetails,
          action.lineIds
        ),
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
    case EstimateTakeoffActions.replaceAssembly.type: {
      state = {
        ...state,
        isAssemblyReplaced: false,
      };
      break;
    }
    case EstimateTakeoffActions.replaceAssemblySuccess.type: {
      state = {
        ...state,
        selectedEstimateLineItem: undefined,
        isAssemblyReplaced: true,
      };
      break;
    }
  }
  return state;
}

function updateExpandedAuditTrailDetailsForLineChange(
  details: AuditTrailExpandedRowDetails[],
  lineIds: string[]
): AuditTrailExpandedRowDetails[] {
  // Check if any entries would be affected
  const hasMatchingEntries = details.some((entry) => entry.lineItems.some((lineItem) => lineIds.includes(lineItem.id)));

  // Only create new array if there are actual updates needed
  if (!hasMatchingEntries) {
    return details;
  }
  // Map to new array with updated rowUpdated flags
  return details.map((entry) =>
    entry.lineItems.some((lineItem) => lineIds.includes(lineItem.id)) ? { ...entry, rowUpdated: true } : entry
  );
}
