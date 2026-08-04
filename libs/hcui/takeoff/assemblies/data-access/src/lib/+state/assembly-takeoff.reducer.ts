import {
  AssemblyCategory,
  AssemblyType,
  CalculationBaseType,
  Catalog,
  ItemMeasureType,
} from '@hcworkspace/data-models/estimate-models';
import {
  AssemblyChangeTracking,
  AssemblyItem,
  SpecializedPreviewAssemblyItem,
  SpecializedItemContentType,
  SpecializedStageItem,
  StageHeader,
} from '@hcworkspace/hcui/takeoff/assemblies/model';
import * as AssemblyCalc from '@hcworkspace/hcui/takeoff/assemblies/util';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import { createReducer, on } from '@ngrx/store';
import { cloneDeep } from 'lodash';
import * as SharedAssemblyTakeoffAction from './shared/assembly-takeoff.actions';
import * as AssemblyAction from './assembly/assembly.actions';
import * as AssemblyItemsAction from './assembly-items/assembly-items.actions';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import {
  trackComponentAdded,
  trackComponentUpdated,
  trackComponentRemoved,
  trackHeaderUpdated,
} from '@hcworkspace/hcui/takeoff/assemblies/util';
import { Guid } from 'guid-typescript';
export const ASSEMBLY_TAKEOFF_FEATURE_KEY = 'assemblyTakeoff';

/** Map of StageHeader arrays keyed by AssemblyCategory */
type StageHeadersMap = Record<string, StageHeader[]>;

const DEFAULT_LENGTH = 1;
const DEFAULT_LENGTH_ADDITION = 15;
const DEFAULT_NUMBER_OF_RUNS = 1;
const DEFAULT_LENGTH_MULTIPLIER = 1;

export interface AssemblyTakeoffState {
  contentCatalog: string;
  assemblyType: AssemblyType | undefined;
  assemblyCategory: AssemblyCategory | undefined;
  specializedAssemblyDescription: string | undefined;
  specializedItems: SpecializedStageItem[];
  stageHeaders: StageHeadersMap;
  selectedStageHeader: StageHeader | undefined;
  selectedStageItem: SpecializedStageItem | undefined;
  assemblyItems: AssemblyItem[] | undefined;
  previewItems: SpecializedPreviewAssemblyItem[];
  previewTotalPrice: number;
  previewTotalLabor: number;
  assemblyCount: number;
  assemblyLength: number;
  annotationGroupId: string;
  isExistingAssembly: boolean;
  isAllAbsoluteAssembly: boolean; // Prevents saving all absolute assemblies in the db until proper support is added
  assemblyChanges: AssemblyChangeTracking;
  originalAssembly: EstimateLineItem | undefined;
  key: string;
}

export const initialState: AssemblyTakeoffState = {
  contentCatalog: undefined,
  assemblyType: undefined,
  assemblyCategory: undefined,
  specializedAssemblyDescription: undefined,
  specializedItems: [],
  selectedStageHeader: undefined,
  stageHeaders: {},
  selectedStageItem: undefined,
  assemblyItems: [],
  previewItems: [],
  previewTotalPrice: undefined,
  previewTotalLabor: undefined,
  assemblyCount: undefined,
  assemblyLength: undefined,
  annotationGroupId: undefined,
  isExistingAssembly: false,
  isAllAbsoluteAssembly: false,
  assemblyChanges: undefined,
  originalAssembly: undefined,
  key: undefined,
};

export interface AssemblyTakeoffPartialState {
  readonly [ASSEMBLY_TAKEOFF_FEATURE_KEY]: AssemblyTakeoffState;
}

export const assemblyTakeoffReducer = createReducer(
  initialState,
  on(AssemblyAction.assemblySelected, SharedAssemblyTakeoffAction.takeoffAssembly, (state, action) => {
    const assemblyCategory = 'assemblyCategory' in action ? action.assemblyCategory : undefined;
    const header =
      assemblyCategory === AssemblyCategory.SpecializedBase
        ? createStageHeader({ ...state }, assemblyCategory, Guid.create().toString(), action.assemblyName, true)
        : undefined;

    return {
      ...state,
      contentCatalog: action.catalog,
      isExistingAssembly: false,
      specializedItems: [],
      assemblyItems: [],
      previewItems: [],
      previewTotalPrice: 0,
      previewTotalLabor: 0,
      selectedStageHeader: header,
    };
  }),
  on(AssemblyAction.specializedStageItemsLoaded, (state, action) => ({
    ...state,
    specializedItems: mergeSpecializedItems(action.append ? state.specializedItems : [], action.items),
  })),
  on(AssemblyAction.specializedStageItemsLoadFailure, (state) => ({
    ...state,
    specializedItems: [],
  })),
  on(SharedAssemblyTakeoffAction.assemblySelectedForEdit, (state, action) => ({
    ...state,
    contentCatalog: action.assembly.catalog,
    isExistingAssembly: true,
    originalAssembly: action.assembly,
  })),
  on(AssemblyAction.assemblyLoaded, (state, action) => ({
    ...state,
    assemblyChanges: { headerUpdates: {}, newComponents: {}, componentUpdates: {}, deletedComponentIds: [] },
    contentCatalog: action.assembly.catalog,
    assemblyCount: action.assembly.count,
    assemblyLength: action.assembly.length,
    assemblyType: action.assembly.assemblyType,
    specializedAssemblyDescription:
      action.assembly.assemblyCategory === AssemblyCategory.SpecializedBase ? action.assembly.description : undefined,
    selectedStageHeader: state.selectedStageHeader
      ? { ...state.selectedStageHeader, assemblyType: action.assembly.assemblyType }
      : undefined,
    assemblyCategory: action.assembly.assemblyCategory,
    annotationGroupId: action.assembly.annotationGroupId,
    key: action.assembly.key,
    assemblyItems: action.assembly.items.map((item) => ({
      ...item,
      totalQuantity: calculateAssemblyItemTotalQuantity(
        item,
        action.assembly.count,
        action.assembly.length,
        state.selectedStageHeader?.numberOfRuns,
        1,
        0
      ),
      priceQuantity: !isNaN(item.priceQuantity) && item.priceQuantity ? item.priceQuantity : 1,
      laborQuantity: !isNaN(item.laborQuantity) && item.laborQuantity ? item.laborQuantity : 1,
    })),
  })),
  on(AssemblyAction.assemblyCategoryChanged, (state, action) => ({
    ...state,
    assemblyCategory: action.category,
    assemblyType: undefined,
    assemblyCount: undefined,
    assemblyLength: undefined,
    assemblyItems: [],
    selectedStageHeader: undefined,
  })),
  on(AssemblyAction.assemblyCountChanged, (state, action) => {
    const assemblyChanges = trackHeaderUpdated(state.assemblyChanges, { count: action.count });

    return {
      ...state,
      assemblyChanges,
      assemblyCount: action.count,
      selectedStageHeader: state.selectedStageHeader
        ? { ...state.selectedStageHeader, count: action.count }
        : undefined,
      assemblyItems: (state.assemblyItems ?? []).map((item) => {
        if (item.calculationBase !== CalculationBaseType.Count) {
          return { ...item, totalQuantity: item.totalQuantity ?? 0 };
        }

        return {
          ...item,
          totalQuantity: calculateAssemblyItemTotalQuantity(
            item,
            action.count,
            state.assemblyLength,
            state.selectedStageHeader?.numberOfRuns,
            1,
            0
          ),
        };
      }),
    };
  }),
  on(AssemblyAction.assemblyLengthChanged, (state, action) => {
    const assemblyChanges = trackHeaderUpdated(state.assemblyChanges, { length: action.length });

    return {
      ...state,
      assemblyChanges: assemblyChanges,
      assemblyLength: action.length,
      selectedStageHeader: state.selectedStageHeader
        ? { ...state.selectedStageHeader, length: action.length }
        : undefined,
      assemblyItems: (state.assemblyItems ?? []).map((item) => {
        if (item.calculationBase !== CalculationBaseType.Length) {
          return { ...item, totalQuantity: item.totalQuantity ?? 0 };
        }

        return {
          ...item,
          totalQuantity: calculateAssemblyItemTotalQuantity(
            item,
            state.assemblyCount,
            action.length,
            state.selectedStageHeader?.numberOfRuns,
            1,
            0
          ),
        };
      }),
    };
  }),
  on(AssemblyItemsAction.assemblyItemHowManyChanged, (state, action) => {
    const items: AssemblyItem[] = cloneDeep(state.assemblyItems);
    const item = items.find((item) => item.assemblyItemId === action.assemblyItemId);

    item.quantity = action.count;
    item.totalQuantity = calculateAssemblyItemTotalQuantity(
      item,
      state.assemblyCount,
      state.assemblyLength,
      state.selectedStageHeader?.numberOfRuns,
      state.selectedStageHeader?.lengthMultiplier,
      state.selectedStageHeader?.lengthAddition
    );
    item.quantityManuallyChanged = true;

    var assemblyChanges = trackComponentUpdated(state.assemblyChanges, {
      lineItemId: action.assemblyItemId,
      itemQuantity: action.count,
    });

    return {
      ...state,
      assemblyChanges,
      contentCatalog: Catalog.EstimateAssembly,
      assemblyItems: items,
    };
  }),
  on(AssemblyItemsAction.assemblyItemHowOftenChanged, (state, action) => {
    const items: AssemblyItem[] = cloneDeep(state.assemblyItems);
    const item = items.find((item) => item.assemblyItemId === action.assemblyItemId);
    item.frequency = action.frequency;
    item.frequencyManuallyChanged = true;

    if (item.calculationBase === CalculationBaseType.Count || item.calculationBase === CalculationBaseType.Length) {
      item.totalQuantity = calculateAssemblyItemTotalQuantity(
        item,
        state.assemblyCount,
        state.assemblyLength,
        state.selectedStageHeader?.numberOfRuns,
        state.selectedStageHeader?.lengthMultiplier,
        state.selectedStageHeader?.lengthAddition
      );
    }

    var assemblyChanges = trackComponentUpdated(state.assemblyChanges, {
      lineItemId: action.assemblyItemId,
      itemFrequency: action.frequency,
    });
    return {
      ...state,
      assemblyChanges,
      contentCatalog: Catalog.EstimateAssembly,
      assemblyItems: items,
    };
  }),
  on(AssemblyItemsAction.assemblyItemCalculationBaseChanged, (state, action) => {
    const items: AssemblyItem[] = cloneDeep(state.assemblyItems);
    const item = items.find((item) => item.assemblyItemId === action.assemblyItemId);

    item.calculationBase = action.calculationBase;

    if (action.calculationBase === CalculationBaseType.Absolute) {
      // Absolute items always reset to 1 frequency when selected.
      item.frequency = 1;
      item.frequencyManuallyChanged = false;
    }

    const newAssemblyType = AssemblyCalc.recalculateAssemblyTypeCalculationBase(items);

    // update count/length values for the selectedStageHeader based on the new assembly type
    const updatedSelectedStageHeader = updateStageHeaderCountLengthValues(state, newAssemblyType);
    const updatedAssemblyCount = updatedSelectedStageHeader ? updatedSelectedStageHeader.count : state.assemblyCount;
    const updatedAssemblyLength = updatedSelectedStageHeader ? updatedSelectedStageHeader.length : state.assemblyLength;

    item.totalQuantity = calculateAssemblyItemTotalQuantity(
      item,
      updatedAssemblyCount,
      updatedAssemblyLength,
      updatedSelectedStageHeader?.numberOfRuns,
      updatedSelectedStageHeader?.lengthMultiplier,
      updatedSelectedStageHeader?.lengthAddition
    );

    var assemblyChanges = trackComponentUpdated(state.assemblyChanges, {
      lineItemId: item.assemblyItemId,
      calculationBaseType: action.calculationBase,
    });
    return {
      ...state,
      assemblyChanges,
      assemblyCount: updatedAssemblyCount,
      assemblyLength: updatedAssemblyLength,
      selectedStageHeader: updatedSelectedStageHeader,
      contentCatalog: Catalog.EstimateAssembly,
      assemblyItems: items,
      assemblyType: newAssemblyType,
      isAllAbsoluteAssembly: AssemblyCalc.isAllAbsoluteAssembly(items),
    };
  }),
  on(AssemblyItemsAction.addedAssemblyItemDetailsLoaded, (state, action) => {
    const items: AssemblyItem[] = cloneDeep(state.assemblyItems);
    let addedItems: AssemblyItem[] = cloneDeep(action.item);
    let assemblyChanges: AssemblyChangeTracking = state.assemblyChanges;
    addedItems.forEach((item) => {
      item.calculationBase = getCalculationBase(item);
      alignCalculationBase(item, state.assemblyType, state.annotationGroupId, state.isExistingAssembly);

      const assemblyItem: AssemblyItem = {
        ...item,
        totalQuantity: 0,
        priceQuantity: item.priceQuantity ?? 1,
        laborQuantity: item.laborQuantity ?? 1,
        frequency: 1,
        quantity: item.quantity ?? 1,
      };
      assemblyItem.totalQuantity = calculateAssemblyItemTotalQuantity(
        assemblyItem,
        state.assemblyCount,
        state.assemblyLength,
        state.selectedStageHeader?.numberOfRuns,
        state.selectedStageHeader?.lengthMultiplier,
        state.selectedStageHeader?.lengthAddition
      );

      items.unshift(assemblyItem);

      assemblyChanges = trackComponentAdded(assemblyChanges, assemblyItem);
    });
    return {
      ...state,
      assemblyChanges,
      assemblyItems: items,
      assemblyType: AssemblyCalc.recalculateAssemblyTypeCalculationBase(items),
      contentCatalog: Catalog.EstimateAssembly,
      isAllAbsoluteAssembly: AssemblyCalc.isAllAbsoluteAssembly(items),
    };
  }),
  on(AssemblyItemsAction.addedStageItemDetailsLoaded, (state, action) => {
    const items: AssemblyItem[] = cloneDeep(state.assemblyItems);
    let addedItems: AssemblyItem[] = cloneDeep(action.items);
    addedItems.forEach((item) => {
      item.calculationBase = getCalculationBase(item);

      const assemblyItem: AssemblyItem = {
        ...item,
        totalQuantity: 0,
        priceQuantity: !isNaN(item.priceQuantity) && item.priceQuantity ? item.priceQuantity : 1,
        laborQuantity: !isNaN(item.laborQuantity) && item.laborQuantity ? item.laborQuantity : 1,
        frequency: 1,
        quantity: item.quantity ?? 1,
      };
      items.unshift(assemblyItem);
    });

    const newAssemblyType = AssemblyCalc.recalculateAssemblyTypeCalculationBase(items);
    const description = addedItems[0]?.itemDescription;

    if (state.selectedStageHeader) {
      return {
        ...state,
        assemblyItems: items.map((item) => {
          return {
            ...item,
            totalQuantity: calculateAssemblyItemTotalQuantity(
              item,
              state.selectedStageHeader.count,
              state.selectedStageHeader.length,
              state.selectedStageHeader.numberOfRuns,
              state.selectedStageHeader.lengthMultiplier,
              state.selectedStageHeader.lengthAddition
            ),
          };
        }),
        assemblyType: newAssemblyType,
        isAllAbsoluteAssembly: AssemblyCalc.isAllAbsoluteAssembly(items),
        selectedStageHeader: { ...state.selectedStageHeader, assemblyType: newAssemblyType },
      };
    }

    const header = createStageHeader(
      { ...state, assemblyType: newAssemblyType, assemblyCount: undefined, assemblyLength: undefined },
      state.assemblyCategory,
      Guid.create().toString(),
      description,
      true
    );
    return {
      ...state,
      assemblyItems: items,
      assemblyType: newAssemblyType,
      assemblyCount: undefined,
      assemblyLength: undefined,
      isAllAbsoluteAssembly: AssemblyCalc.isAllAbsoluteAssembly(items),
      selectedStageHeader: header,
    };
  }),
  on(AssemblyItemsAction.assemblyCustomItemAdded, (state, action) => {
    const items: AssemblyItem[] = cloneDeep(state.assemblyItems);
    const assemblyItem: AssemblyItem = cloneDeep(action.item);

    alignCalculationBase(action.item, state.assemblyType, state.annotationGroupId, state.isExistingAssembly);

    assemblyItem.frequency = 1;
    assemblyItem.quantity = 1;

    assemblyItem.totalQuantity = calculateAssemblyItemTotalQuantity(
      assemblyItem,
      state.assemblyCount,
      state.assemblyLength,
      state.selectedStageHeader?.numberOfRuns,
      state.selectedStageHeader?.lengthMultiplier,
      state.selectedStageHeader?.lengthAddition
    );
    items.unshift(assemblyItem);

    const assemblyChanges = trackComponentAdded(state.assemblyChanges, assemblyItem);
    const newAssemblyType = AssemblyCalc.recalculateAssemblyTypeCalculationBase(items);
    const isAllAbsoluteAssembly = AssemblyCalc.isAllAbsoluteAssembly(items);
    const isSpecializedCategory =
      state.assemblyCategory === AssemblyCategory.SpecializedAccessories ||
      state.assemblyCategory === AssemblyCategory.SpecializedWiring;

    if (state.selectedStageHeader) {
      return {
        ...state,
        assemblyItems: items,
        assemblyType: newAssemblyType,
        isAllAbsoluteAssembly,
        selectedStageHeader: { ...state.selectedStageHeader, assemblyType: newAssemblyType },
      };
    }

    if (isSpecializedCategory) {
      const description = assemblyItem.itemDescription;

      const header = createStageHeader(
        { ...state, assemblyType: newAssemblyType, assemblyCount: undefined, assemblyLength: undefined },
        state.assemblyCategory,
        Guid.create().toString(),
        description,
        true
      );

      return {
        ...state,
        assemblyChanges,
        contentCatalog: Catalog.EstimateAssembly,
        assemblyItems: items,
        assemblyType: newAssemblyType,
        assemblyCount: undefined,
        assemblyLength: undefined,
        isAllAbsoluteAssembly,
        selectedStageHeader: header,
      };
    }

    return {
      ...state,
      assemblyChanges,
      contentCatalog: Catalog.EstimateAssembly,
      assemblyItems: items,
      assemblyType: newAssemblyType,
      isAllAbsoluteAssembly,
    };
  }),
  on(AssemblyItemsAction.assemblyItemDeleted, (state, action) => {
    const items = state.assemblyItems.filter((assemblyItem) => assemblyItem.assemblyItemId !== action.assemblyItemId);
    var assemblyChanges = trackComponentRemoved(state.assemblyChanges, action.assemblyItemId);

    return {
      ...state,
      assemblyChanges,
      contentCatalog: Catalog.EstimateAssembly,
      assemblyItems: [...items],
      assemblyType: AssemblyCalc.recalculateAssemblyTypeCalculationBase(items),
      isAllAbsoluteAssembly: AssemblyCalc.isAllAbsoluteAssembly(items),
    };
  }),
  on(AssemblyAction.specializedAssemblyDescriptionChanged, (state, action) => ({
    ...state,
    specializedAssemblyDescription: action.description,
  })),
  on(AssemblyAction.specializedStageItemSelected, (state, action) => ({
    ...state,
    selectedStageItem: action.item,
    assemblyItems: [],
    selectedStageHeader: undefined,
  })),
  on(AssemblyAction.specializedStageItemDetailsLoaded, (state, action) => {
    if (!state.selectedStageItem) return state;
    const items: AssemblyItem[] = action.items.map((item) => {
      const calculationBase = getCalculationBase(item);
      const assemblyItem: AssemblyItem = {
        ...item,
        calculationBase,
        totalQuantity: 0,
        priceQuantity: !isNaN(item.priceQuantity) && item.priceQuantity ? item.priceQuantity : 1,
        laborQuantity: !isNaN(item.laborQuantity) && item.laborQuantity ? item.laborQuantity : 1,
        frequency: 1,
        quantity: item.quantity ?? 1,
      };
      return assemblyItem;
    });
    const newAssemblyType = AssemblyCalc.recalculateAssemblyTypeCalculationBase(items);
    const selectedStageItem = state.selectedStageItem;
    const header = createStageHeader(
      {
        ...state,
        assemblyType: newAssemblyType,
      },
      selectedStageItem.category,
      selectedStageItem.id,
      selectedStageItem.description,
      true
    );
    return {
      ...state,
      assemblyItems:
        state.assemblyCategory !== AssemblyCategory.SpecializedWiring
          ? items
          : (items ?? []).map((item) => {
              return {
                ...item,
                totalQuantity: calculateAssemblyItemTotalQuantity(
                  item,
                  header.count,
                  header.length,
                  header.numberOfRuns,
                  header.lengthMultiplier,
                  header.lengthAddition
                ),
              };
            }),
      assemblyType: newAssemblyType,
      assemblyCount: header.count,
      assemblyLength: header.length,
      isAllAbsoluteAssembly: AssemblyCalc.isAllAbsoluteAssembly(items),
      selectedStageHeader: header,
    };
  }),
  on(AssemblyAction.specializedStageItemDetailsLoadFailure, (state) => ({
    ...state,
    assemblyItems: [],
  })),
  on(AssemblyAction.numberOfRunsChanged, (state, { numberOfRuns }) => {
    return {
      ...state,
      selectedStageHeader: state.selectedStageHeader ? { ...state.selectedStageHeader, numberOfRuns } : undefined,
      assemblyItems: state.assemblyItems.map((item) => ({
        ...item,
        totalQuantity: calculateAssemblyItemTotalQuantity(
          item,
          state.selectedStageHeader?.count,
          state.selectedStageHeader?.length,
          numberOfRuns,
          state.selectedStageHeader?.lengthMultiplier,
          state.selectedStageHeader?.lengthAddition
        ),
      })),
    };
  }),
  on(AssemblyAction.lengthMultiplierChanged, (state, { lengthMultiplier }) => {
    return {
      ...state,
      selectedStageHeader: state.selectedStageHeader ? { ...state.selectedStageHeader, lengthMultiplier } : undefined,
      assemblyItems: state.assemblyItems.map((item) => ({
        ...item,
        totalQuantity: calculateAssemblyItemTotalQuantity(
          item,
          state.selectedStageHeader?.count,
          state.selectedStageHeader?.length,
          state.selectedStageHeader?.numberOfRuns,
          lengthMultiplier,
          state.selectedStageHeader?.lengthAddition
        ),
      })),
    };
  }),
  on(AssemblyAction.lengthAdditionChanged, (state, { lengthAddition }) => {
    return {
      ...state,
      selectedStageHeader: state.selectedStageHeader ? { ...state.selectedStageHeader, lengthAddition } : undefined,
      assemblyItems: state.assemblyItems.map((item) => ({
        ...item,
        totalQuantity: calculateAssemblyItemTotalQuantity(
          item,
          state.selectedStageHeader?.count,
          state.selectedStageHeader?.length,
          state.selectedStageHeader?.numberOfRuns,
          state.selectedStageHeader?.lengthMultiplier,
          lengthAddition
        ),
      })),
    };
  }),
  on(AssemblyAction.stageItemAddedToPreview, (state) => {
    // Mark the header as committed.
    const updatedHeader = { ...state.selectedStageHeader, isEditing: false };
    // Add it to the stageHeaders map
    const updatedHeaders = addStageHeader(state.stageHeaders, updatedHeader);

    //Calculate preview total price and labor by summing the totals of all stage headers committed and in preview
    const allHeaders = Object.values(updatedHeaders).flat();
    const previewTotalPrice = allHeaders.reduce((sum, h) => sum + h.totalPrice, 0);
    const previewTotalLabor = allHeaders.reduce((sum, h) => sum + h.totalLabor, 0);

    const currentCategory = state.assemblyCategory;

    const committedItems: SpecializedPreviewAssemblyItem[] = (state.assemblyItems ?? []).map((item) => ({
      ...item,
      assemblyCategory: currentCategory,
      count:
        item.calculationBase === CalculationBaseType.Absolute
          ? 1
          : item.calculationBase === CalculationBaseType.Count
            ? updatedHeader.count
            : undefined,
      length: item.calculationBase === CalculationBaseType.Length ? updatedHeader.length : undefined,
      lengthMultiplier:
        currentCategory === AssemblyCategory.SpecializedWiring ? updatedHeader.lengthMultiplier : undefined,
      lengthAddition: currentCategory === AssemblyCategory.SpecializedWiring ? updatedHeader.lengthAddition : undefined,
      parallelRuns: currentCategory === AssemblyCategory.SpecializedBase ? updatedHeader.numberOfRuns : undefined,
      runsToFill: currentCategory !== AssemblyCategory.SpecializedBase ? updatedHeader.numberOfRuns : undefined,
    }));

    return {
      ...state,
      previewItems: cloneDeep([...committedItems, ...state.previewItems]),
      assemblyItems: [],
      assemblyCount: undefined,
      assemblyLength: undefined,
      selectedStageItem: undefined,
      stageHeaders: updatedHeaders,
      selectedStageHeader: undefined,
      previewTotalPrice,
      previewTotalLabor,
    };
  }),
  on(AssemblyAction.stagePriceAndLaborCalculated, (state, action) => ({
    ...state,
    selectedStageHeader: state.selectedStageHeader
      ? { ...state.selectedStageHeader, totalPrice: action.totalPrice, totalLabor: action.totalLabor }
      : undefined,
  })),
  on(AssemblyAction.specializedStageItemDeselected, (state) => {
    if (state.assemblyCategory === AssemblyCategory.SpecializedBase) {
      const items =
        state.previewItems
          .filter((item) => item.assemblyCategory === state.assemblyCategory)
          .map((item) => item as AssemblyItem) ?? [];
      const baseAssemblyHeader = getSpecializedBaseHeader(state);
      return {
        ...state,
        assemblyCount: baseAssemblyHeader?.count,
        assemblyLength: baseAssemblyHeader?.length,
        assemblyType: baseAssemblyHeader?.assemblyType,
        selectedStageHeader: baseAssemblyHeader,
        assemblyItems: items,
      };
    }

    const listId = state.selectedStageItem?.listId;
    const listItem = listId
      ? state.specializedItems.find(
          (item) => item.id === listId && item.contentType === SpecializedItemContentType.List
        )
      : undefined;

    return {
      ...state,
      selectedStageItem: listItem,
      assemblyType: undefined,
      assemblyCount: undefined,
      assemblyLength: undefined,
      assemblyItems: [],
      selectedStageHeader: undefined,
    };
  }),
  on(CoreTakeoffAction.descriptionUpdated, (state, action) => {
    const assemblyChanges = trackHeaderUpdated(state.assemblyChanges, { description: action.description });
    return {
      ...state,
      assemblyChanges,
      contentCatalog: Catalog.EstimateAssembly,
    };
  })
);

/**
 * When adding an item into an existing assembly that is linked to an annotation we must
 * enforce the incoming calculation base to match that of the assembly when dealing with a count only or length only assembly
 * as we cannot change the assembly type once it is linked.
 */
const alignCalculationBase = (
  item: AssemblyItem,
  assemblyType: AssemblyType,
  annotationGroupId: string,
  isExistingAssembly: boolean
) => {
  if (annotationGroupId && isExistingAssembly) {
    if (assemblyType === AssemblyType.Count) {
      // All items must be count based
      item.calculationBase = CalculationBaseType.Count;
    }
    if (assemblyType === AssemblyType.Length) {
      // All items must be length based
      item.calculationBase = CalculationBaseType.Length;
    }
  }
};

// this method is used to determine the calculation base of an assembly item
const getCalculationBase = (assemblyItem: AssemblyItem): CalculationBaseType => {
  //Fallback to Count
  let calculationBase = CalculationBaseType.Count;
  if (assemblyItem.calculationBase) {
    calculationBase = assemblyItem.calculationBase;
  } else {
    if (assemblyItem.measureType === ItemMeasureType.Length) {
      calculationBase = CalculationBaseType.Length;
    }
  }

  return calculationBase;
};

const calculateAssemblyItemTotalQuantity = (
  item: AssemblyItem,
  assemblyCount: number,
  assemblyLength: number,
  parallelRuns: number,
  lengthMultiplier: number,
  lengthAddition: number
) => {
  const safeParallelRuns = parallelRuns > 0 ? parallelRuns : DEFAULT_NUMBER_OF_RUNS;
  const safeLengthMultiplier = lengthMultiplier > 0 ? lengthMultiplier : DEFAULT_LENGTH_MULTIPLIER;
  const safeLengthAddition =
    typeof lengthAddition === 'number' && !Number.isNaN(lengthAddition) && lengthAddition >= 0 ? lengthAddition : 0;
  const safeFrequency = item.frequency > 0 ? item.frequency : 1;
  const ratio = (item.quantity ?? 0) / safeFrequency;

  if (item.calculationBase === CalculationBaseType.Count) {
    const safeCount = typeof assemblyCount === 'number' && !Number.isNaN(assemblyCount) ? assemblyCount : 0;
    return safeCount * ratio * safeParallelRuns;
  }

  if (item.calculationBase === CalculationBaseType.Length) {
    const safeLength = typeof assemblyLength === 'number' && !Number.isNaN(assemblyLength) ? assemblyLength : 0;
    return (safeLength + safeLengthAddition) * ratio * safeParallelRuns * safeLengthMultiplier;
  }

  if (item.calculationBase === CalculationBaseType.Absolute) {
    return ratio * safeParallelRuns;
  }

  // Preserve existing behavior for legacy items that do not expose a calculation base.
  return item.totalQuantity ?? 0;
};

/** Create a new StageHeader with a unique key */
const createStageHeader = (
  state: AssemblyTakeoffState,
  category: AssemblyCategory,
  headerId: string,
  description: string,
  isEditing: boolean
): StageHeader => ({
  headerKey: Guid.create().toString(),
  assemblyHeaderId: headerId,
  description,
  count: state.assemblyCount,
  length: getLength(state),
  numberOfRuns: getNumberOfRuns(state),
  lengthMultiplier: DEFAULT_LENGTH_MULTIPLIER,
  lengthAddition: getLengthAddition(state),
  category,
  assemblyType: state.assemblyType,
  totalPrice: 0,
  totalLabor: 0,
  isEditing,
  metadata: {
    createdDate: new Date(),
  },
});

/** Add a new header to the stageHeaders map */
const addStageHeader = (stageHeaders: StageHeadersMap, newHeader: StageHeader): StageHeadersMap => {
  const category = newHeader.category;
  const existingHeaders = stageHeaders[category] ?? [];

  return {
    ...stageHeaders,
    [category]: [...existingHeaders, newHeader],
  };
};

const updateStageHeaderCountLengthValues = (state: AssemblyTakeoffState, assemblyType: AssemblyType): StageHeader => {
  if (state.selectedStageHeader === undefined) {
    return undefined;
  }
  let updatedSelectedStageHeader = { ...state.selectedStageHeader, assemblyType } as StageHeader;
  switch (assemblyType) {
    case AssemblyType.Count:
      updatedSelectedStageHeader = {
        ...updatedSelectedStageHeader,
        length: undefined,
        lengthMultiplier: undefined,
        lengthAddition: undefined,
      } as StageHeader;
      break;
    case AssemblyType.Length:
      updatedSelectedStageHeader = {
        ...updatedSelectedStageHeader,
        count: undefined,
        length: getLength(state),
        lengthMultiplier: DEFAULT_LENGTH_MULTIPLIER,
        lengthAddition: getLengthAddition(state),
      } as StageHeader;
      break;
    case AssemblyType.LengthAndCount:
      updatedSelectedStageHeader = {
        ...updatedSelectedStageHeader,
        length: state.assemblyLength ?? getLength(state),
        lengthMultiplier: updatedSelectedStageHeader?.lengthMultiplier ?? DEFAULT_LENGTH_MULTIPLIER,
        lengthAddition: updatedSelectedStageHeader?.lengthAddition ?? getLengthAddition(state),
      } as StageHeader;
      break;
  }
  return updatedSelectedStageHeader;
};

const mergeSpecializedItems = (
  currentItems: SpecializedStageItem[],
  incomingItems: SpecializedStageItem[]
): SpecializedStageItem[] => {
  const itemKey = (item: SpecializedStageItem) => `${item.id}::${item.listId ?? ''}`;
  const mergedByKey = new Map<string, SpecializedStageItem>();

  currentItems.forEach((item) => mergedByKey.set(itemKey(item), item));
  incomingItems.forEach((item) => mergedByKey.set(itemKey(item), item));

  return Array.from(mergedByKey.values());
};

const getSpecializedBaseHeader = (state: AssemblyTakeoffState): StageHeader | undefined => {
  const headers = state.stageHeaders[AssemblyCategory.SpecializedBase] ?? [];
  return headers.length > 0 ? headers[headers.length - 1] : undefined;
};

const getLastCreatedHeader = (state: AssemblyTakeoffState): StageHeader | undefined => {
  const allHeaders = Object.values(state.stageHeaders).flat();
  if (allHeaders.length === 0) return undefined;
  return allHeaders.reduce((latest, header) => {
    const latestDate = latest.metadata?.createdDate;
    const headerDate = header.metadata?.createdDate;
    return headerDate > latestDate ? header : latest;
  });
};

const getLength = (state: AssemblyTakeoffState): number | undefined => {
  if (state.assemblyCategory === AssemblyCategory.SpecializedWiring) {
    return getSpecializedBaseHeader(state)?.length ?? DEFAULT_LENGTH;
  }
  return state.assemblyLength;
};

const getNumberOfRuns = (state: AssemblyTakeoffState): number | undefined => {
  if (state.assemblyCategory === AssemblyCategory.SpecializedBase) {
    return DEFAULT_NUMBER_OF_RUNS;
  }
  // try to use the number of runs from the last created header if it exists and is not the default value
  const lastCreatedHeader = getLastCreatedHeader(state);
  if (lastCreatedHeader && lastCreatedHeader.numberOfRuns !== DEFAULT_NUMBER_OF_RUNS) {
    return lastCreatedHeader?.numberOfRuns;
  }
  // if there are any headers for the SpecializedBase category, use the number of runs from the last one
  const headers = state.stageHeaders[AssemblyCategory.SpecializedBase] ?? [];
  if (headers.length === 0) return DEFAULT_NUMBER_OF_RUNS;
  return headers[headers.length - 1]?.numberOfRuns;
};

const getLengthAddition = (state: AssemblyTakeoffState): number | undefined => {
  if (state.assemblyCategory !== AssemblyCategory.SpecializedWiring) {
    return 0;
  }
  // try to use the length addition from the last created header if it exists and is not the default value
  const lastCreatedHeader = getLastCreatedHeader(state);
  if (
    lastCreatedHeader &&
    lastCreatedHeader.lengthAddition > 0 &&
    DEFAULT_LENGTH_ADDITION !== lastCreatedHeader.lengthAddition
  ) {
    return lastCreatedHeader?.lengthAddition;
  }
  return DEFAULT_LENGTH_ADDITION;
};
