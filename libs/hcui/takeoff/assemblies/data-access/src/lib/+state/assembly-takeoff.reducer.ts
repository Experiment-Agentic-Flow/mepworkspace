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
  SpecializedStageItem,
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
export const ASSEMBLY_TAKEOFF_FEATURE_KEY = 'assemblyTakeoff';

export interface AssemblyTakeoffState {
  contentCatalog: string;
  assemblyType: AssemblyType | undefined;
  assemblyCategory: AssemblyCategory | undefined;
  specializedAssemblyDescription: string | undefined;
  specializedItems: SpecializedStageItem[];
  assemblyItems: AssemblyItem[] | undefined;
  previewItems: AssemblyItem[];
  previewTotalPrice: number;
  previewTotalLabor: number;
  assemblyCount: number;
  assemblyLength: number;
  assemblyParallelRuns: number;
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
  assemblyItems: undefined,
  previewItems: [],
  previewTotalPrice: undefined,
  previewTotalLabor: undefined,
  assemblyCount: undefined,
  assemblyLength: undefined,
  assemblyParallelRuns: 1,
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
  on(AssemblyAction.assemblySelected, SharedAssemblyTakeoffAction.takeoffAssembly, (state, action) => ({
    ...state,
    contentCatalog: action.catalog,
    isExistingAssembly: false,
    specializedItems: [],
    previewItems: [],
    previewTotalPrice: 0,
    previewTotalLabor: 0,
  })),
  on(AssemblyAction.specializedStageItemsLoaded, (state, action) => ({
    ...state,
    specializedItems: action.items,
  })),
  on(AssemblyAction.specializedStageItemsLoadFailure, (state) => ({
    ...state,
    specializedItems: [],
  })),
  on(SharedAssemblyTakeoffAction.assemblySelectedForEdit, (state, action) => {
    return {
      ...state,
      contentCatalog: action.assembly.catalog,
      isExistingAssembly: true,
      originalAssembly: action.assembly,
    };
  }),
  on(AssemblyAction.assemblyLoaded, (state, action) => ({
    ...state,
    assemblyChanges: { headerUpdates: {}, newComponents: {}, componentUpdates: {}, deletedComponentIds: [] },
    contentCatalog: action.assembly.catalog,
    assemblyCount: action.assembly.count,
    assemblyLength: action.assembly.length,
    assemblyParallelRuns: action.assembly.parallelRuns ?? 1,
    assemblyType: action.assembly.assemblyType,
    specializedAssemblyDescription:
      action.assembly.assemblyCategory === AssemblyCategory.SpecializedBase ? action.assembly.description : undefined,
    assemblyCategory: action.assembly.assemblyCategory,
    annotationGroupId: action.assembly.annotationGroupId,
    key: action.assembly.key,
    assemblyItems: action.assembly.items.map((item) => ({
      ...item,
      totalQuantity: calculateAssemblyItemTotalQuantity(
        item,
        action.assembly.count,
        action.assembly.length,
        action.assembly.parallelRuns ?? 1
      ),
      priceQuantity: !isNaN(item.priceQuantity) && item.priceQuantity ? item.priceQuantity : 1,
      laborQuantity: !isNaN(item.laborQuantity) && item.laborQuantity ? item.laborQuantity : 1,
    })),
  })),
  on(AssemblyAction.assemblyCountChanged, (state, action) => {
    var assemblyChanges = trackHeaderUpdated(state.assemblyChanges, { count: action.count });

    return {
      ...state,
      assemblyChanges,
      assemblyCount: action.count,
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
            state.assemblyParallelRuns
          ),
        };
      }),
    };
  }),
  on(AssemblyAction.assemblyLengthChanged, (state, action) => {
    var assemblyChanges = trackHeaderUpdated(state.assemblyChanges, { length: action.length });

    return {
      ...state,
      assemblyChanges: assemblyChanges,
      assemblyLength: action.length,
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
            state.assemblyParallelRuns
          ),
        };
      }),
    };
  }),
  on(AssemblyAction.assemblyParallelRunsChanged, (state, action) => {
    return {
      ...state,
      assemblyParallelRuns: action.parallelRuns,
      assemblyItems: (state.assemblyItems ?? []).map((item) => ({
        ...item,
        totalQuantity: calculateAssemblyItemTotalQuantity(
          item,
          state.assemblyCount,
          state.assemblyLength,
          action.parallelRuns
        ),
      })),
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
      state.assemblyParallelRuns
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
        state.assemblyParallelRuns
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

    item.totalQuantity = calculateAssemblyItemTotalQuantity(
      item,
      state.assemblyCount,
      state.assemblyLength,
      state.assemblyParallelRuns
    );

    var assemblyChanges = trackComponentUpdated(state.assemblyChanges, {
      lineItemId: item.assemblyItemId,
      calculationBaseType: action.calculationBase,
    });
    return {
      ...state,
      assemblyChanges,
      contentCatalog: Catalog.EstimateAssembly,
      assemblyItems: items,
      assemblyType: AssemblyCalc.recalculateAssemblyTypeCalculationBase(items),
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
        state.assemblyParallelRuns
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
      state.assemblyParallelRuns
    );
    items.unshift(assemblyItem);

    var assemblyChanges = trackComponentAdded(state.assemblyChanges, assemblyItem);

    return {
      ...state,
      assemblyChanges,
      contentCatalog: Catalog.EstimateAssembly,
      assemblyItems: items,
      assemblyType: AssemblyCalc.recalculateAssemblyTypeCalculationBase(items),
      isAllAbsoluteAssembly: AssemblyCalc.isAllAbsoluteAssembly(items),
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
  on(AssemblyAction.assemblyItemsAddedToPreview, (state) => ({
    ...state,
    previewItems: cloneDeep(state.previewItems.concat(state.assemblyItems)),
  })),
  on(AssemblyAction.previewPriceAndLaborCalculated, (state, action) => ({
    ...state,
    previewTotalPrice: action.totalPrice,
    previewTotalLabor: action.totalLabor,
  })),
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
  parallelRuns: number
) => {
  const safeParallelRuns = parallelRuns > 0 ? parallelRuns : 1;
  const safeFrequency = item.frequency > 0 ? item.frequency : 1;
  const ratio = (item.quantity ?? 0) / safeFrequency;

  if (item.calculationBase === CalculationBaseType.Count) {
    const safeCount = typeof assemblyCount === 'number' && !Number.isNaN(assemblyCount) ? assemblyCount : 0;
    return safeCount * ratio * safeParallelRuns;
  }

  if (item.calculationBase === CalculationBaseType.Length) {
    const safeLength = typeof assemblyLength === 'number' && !Number.isNaN(assemblyLength) ? assemblyLength : 0;
    return safeLength * ratio * safeParallelRuns;
  }

  if (item.calculationBase === CalculationBaseType.Absolute) {
    return ratio * safeParallelRuns;
  }

  // Preserve existing behavior for legacy items that do not expose a calculation base.
  return item.totalQuantity ?? 0;
};
