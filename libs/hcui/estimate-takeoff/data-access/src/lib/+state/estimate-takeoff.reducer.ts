import {
  AssemblyType,
  Catalog,
  ContentItemSize,
  EstimateLineItem,
  ItemMeasureType,
} from '@hcworkspace/data-models/estimate-models';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import cloneDeep from 'lodash/cloneDeep';

export const ESTIMATETAKEOFF_FEATURE_KEY = 'estimateTakeoff';

export interface EstimateTakeoffState {
  isAuditTrailLoaded: boolean;
  isAutoFittingsToggled: boolean;
  selectedEstimateLineItem: EstimateLineItem; // it's used when an item is selected after search
  isEstimateItemCreated: boolean;
  isEstimateItemQuantityUpdated: boolean;
  isEstimateItemDeleted: boolean;
  isEstimateItemDuplicated: boolean;
  isEstimateItemError: boolean;
  availableLineItemSizes: ContentItemSize[];
  isLineItemDescriptionUniqueError: boolean;
  lineItemToCreate: EstimateLineItem; // it's used when an item it's submitted from sliders
  isLineItemQuantitiesUpdated: boolean;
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
  lineItemToCreate: undefined,
  isAuditTrailLoaded: false,
  isAutoFittingsToggled: true,
  isLineItemQuantitiesUpdated: false,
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
    case EstimateTakeoffActions.createAssembly.type:
    case EstimateTakeoffActions.createLineItems.type:
    case EstimateTakeoffActions.createLineItem.type: {
      state = {
        ...state,
        isEstimateItemCreated: false,
        isEstimateItemError: false,
      };
      break;
    }
    case EstimateTakeoffActions.createAssemblySuccess.type:
    case EstimateTakeoffActions.createLineItemsSuccess.type:
    case EstimateTakeoffActions.createLineItemSuccess.type: {
      state = {
        ...state,
        selectedEstimateLineItem: undefined,
        availableLineItemSizes: [],
        isEstimateItemCreated: true,
        isLineItemDescriptionUniqueError: false,
        lineItemToCreate: undefined,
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
        lineItemToCreate: undefined,
      };
      break;
    }
    case EstimateTakeoffActions.updateSelectedLineItemDescription.type: {
      let catalog = state.selectedEstimateLineItem.catalog;
      let itemId = state.selectedEstimateLineItem.itemId;

      if (state.selectedEstimateLineItem.isAssembly) {
        catalog = Catalog.Custom;
        itemId = undefined;
      }

      state = {
        ...state,
        selectedEstimateLineItem: {
          ...state.selectedEstimateLineItem,
          itemDescription: action.description,
          catalog,
          itemId,
        },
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
    case EstimateTakeoffActions.updateSelectedAssemblyQuantities.type: {
      const assemblyType: AssemblyType = state.selectedEstimateLineItem?.assemblyType;
      //do not set assemblyCount in state when AssemblyType is Length
      const assemblyCount = assemblyType === AssemblyType.Length || assemblyType == null ? undefined : action.assemblyCount;
      //do not set assemblyLength in state when AssemblyType is Count
      const assemblyLength = assemblyType === AssemblyType.Count || assemblyType == null ? undefined : action.assemblyLength;
      state = {
        ...state,
        selectedEstimateLineItem: {
          ...state.selectedEstimateLineItem,
          assemblyCount: assemblyCount,
          assemblyLength: assemblyLength,
        },
      };
      break;
    }
    case EstimateTakeoffActions.calculateAssemblyPriceLaborSuccess.type: {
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
        lineItemToCreate: undefined,
      };
      break;
    }

    case EstimateTakeoffActions.updateAssemblyItem.type: {
      state = {
        ...state,
        selectedEstimateLineItem: {
          ...state.selectedEstimateLineItem,
          catalog: Catalog.Custom,
          itemId: undefined,
          children: state.selectedEstimateLineItem.children.map((assemblyItem) =>
            assemblyItem.id === action.assemblyItem.id
              ? { ...assemblyItem, quantity: action.assemblyItem.quantity }
              : assemblyItem
          ),
        },
      };
      break;
    }
    case EstimateTakeoffActions.deleteAssemblyItem.type: {
      const index = state.selectedEstimateLineItem.children.findIndex((x) => x.id === action.assemblyItem.id);
      const lineItemChildren = cloneDeep(state.selectedEstimateLineItem.children);
      lineItemChildren.splice(index, 1),
        (state = {
          ...state,
          selectedEstimateLineItem: {
            ...state.selectedEstimateLineItem,
            catalog: Catalog.Custom,
            itemId: undefined,
            children: lineItemChildren,
          },
        });
      break;
    }
    case EstimateTakeoffActions.addAssemblyItem.type: {
      const lineItemChildrens = cloneDeep(state.selectedEstimateLineItem.children);
      lineItemChildrens.unshift(action.assemblyItem);
      state = {
        ...state,
        selectedEstimateLineItem: {
          ...state.selectedEstimateLineItem,
          catalog: Catalog.Custom,
          itemId: undefined,
          children: lineItemChildrens,
        },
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
    case EstimateTakeoffActions.setIsAutoFittingsToggled.type: {
      state = {
        ...state,
        isAutoFittingsToggled: action.isAutoFittingsToggled,
      };
      break;
    }
    case EstimateTakeoffActions.updateAssemblyComponentItem.type: {
      state = {
        ...state,
        selectedEstimateLineItem: {
          ...state.selectedEstimateLineItem,
          catalog: Catalog.Custom,
          itemId: undefined,
          measureType: action.updates.assemblyType
            ? action.updates.assemblyType === AssemblyType.Count
              ? ItemMeasureType.Count
              : ItemMeasureType.Length
            : state.selectedEstimateLineItem.measureType,
          assemblyType: action.updates.assemblyType ?? state.selectedEstimateLineItem.assemblyType,
          children: state.selectedEstimateLineItem.children.map((assemblyItem) =>
            assemblyItem.id === action.updates.assemblyItem.id ? action.updates.assemblyItem : assemblyItem
          ),
        },
      };
      break;
    }
    case EstimateTakeoffActions.deleteAssemblyComponentItem.type: {
      const index = state.selectedEstimateLineItem.children.findIndex((x) => x.id === action.updates.assemblyItem.id);
      const lineItemChildren = cloneDeep(state.selectedEstimateLineItem.children);
      lineItemChildren.splice(index, 1);
      state = {
        ...state,
        selectedEstimateLineItem: {
          ...state.selectedEstimateLineItem,
          catalog: Catalog.Custom,
          itemId: undefined,
          measureType: action.updates.assemblyType
            ? action.updates.assemblyType === AssemblyType.Count
              ? ItemMeasureType.Count
              : ItemMeasureType.Length
            : state.selectedEstimateLineItem.measureType,
          assemblyType: action.updates.assemblyType ?? state.selectedEstimateLineItem.assemblyType,
          children: lineItemChildren,
        },
      };
      break;
    }
    case EstimateTakeoffActions.addAssemblyComponentItem.type: {
      const lineItemChildrens = cloneDeep(state.selectedEstimateLineItem.children);
      lineItemChildrens.unshift(action.updates.assemblyItem);
      state = {
        ...state,
        selectedEstimateLineItem: {
          ...state.selectedEstimateLineItem,
          assemblyType: action.updates.assemblyType ?? state.selectedEstimateLineItem.assemblyType,
          catalog: Catalog.Custom,
          children: lineItemChildrens,
          itemId: undefined,
          measureType: action.updates.assemblyType
            ? action.updates.assemblyType === AssemblyType.Count
              ? ItemMeasureType.Count
              : ItemMeasureType.Length
            : state.selectedEstimateLineItem.measureType,
        },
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
  }
  return state;
}
