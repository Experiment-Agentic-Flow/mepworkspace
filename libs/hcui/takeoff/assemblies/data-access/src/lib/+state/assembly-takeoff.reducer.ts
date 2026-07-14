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

/** Default length addition for assemblies */
const DEFAULT_LENGTH_ADDITION = 15;

export interface AssemblyTakeoffState {
  contentCatalog: string;
  assemblyType: AssemblyType | undefined;
  assemblyCategory: AssemblyCategory | undefined;
  specializedAssemblyDescription: string | undefined;
  specializedItems: SpecializedStageItem[];
  stageHeaders: StageHeadersMap;
  selectedStageHeaderKey: string | undefined;
  selectedStageItem: SpecializedStageItem | undefined;
  assemblyItems: AssemblyItem[] | undefined;
  previewItems: SpecializedPreviewAssemblyItem[];
  previewTotalPrice: number;
  previewTotalLabor: number;
  assemblyCount: number;
  assemblyLength: number;
  numberOfRuns: number;
  lengthMultiplier: number;
  lengthAddition: number;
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
  selectedStageHeaderKey: undefined,
  stageHeaders: {},
  selectedStageItem: undefined,
  assemblyItems: undefined,
  previewItems: [],
  previewTotalPrice: undefined,
  previewTotalLabor: undefined,
  assemblyCount: undefined,
  assemblyLength: undefined,
  numberOfRuns: 1,
  lengthMultiplier: 1,
  lengthAddition: DEFAULT_LENGTH_ADDITION,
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
    stageHeaders: {},
    assemblyItems: [],
    previewItems: [],
    previewTotalPrice: 0,
    previewTotalLabor: 0,
  })),
  on(AssemblyAction.specializedStageItemsLoaded, (state, action) => ({
    ...state,
    specializedItems: action.append
      ? mergeSpecializedItems(state.specializedItems, action.items)
      : mergeSpecializedItems([], action.items),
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
    numberOfRuns: action.assembly.parallelRuns ?? 1,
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
        action.assembly.parallelRuns ?? 1,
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
    numberOfRuns:
      action.category === AssemblyCategory.SpecializedBase
        ? (getLatestHeaderNumberOfRuns(state, AssemblyCategory.SpecializedBase) ?? state.numberOfRuns)
        : state.numberOfRuns,
  })),
  on(AssemblyAction.assemblyCountChanged, (state, action) => {
    // Guard: In stage context the core measure component re-emits stale base assembly values.
    // This cannot be solved at effect level alone because reducers run synchronously before effects,
    // so the state would be corrupted before any effect can react.
    if (state.selectedStageItem || state.selectedStageHeaderKey) return state;
    const assemblyChanges = trackHeaderUpdated(state.assemblyChanges, { count: action.count });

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
            state.numberOfRuns,
            1,
            0
          ),
        };
      }),
    };
  }),
  on(AssemblyAction.assemblyLengthChanged, (state, action) => {
    // Guard: In stage context the core measure component re-emits stale base assembly values.
    // This cannot be solved at effect level alone because reducers run synchronously before effects,
    // so the state would be corrupted before any effect can react.
    if (state.selectedStageItem || state.selectedStageHeaderKey) return state;
    const assemblyChanges = trackHeaderUpdated(state.assemblyChanges, { length: action.length });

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
            state.numberOfRuns,
            1,
            0
          ),
        };
      }),
    };
  }),
  on(AssemblyAction.assemblyParallelRunsChanged, (state, action) => ({
    ...state,
    numberOfRuns: action.parallelRuns,
    assemblyItems: (state.assemblyItems ?? []).map((item) => ({
      ...item,
      totalQuantity: calculateAssemblyItemTotalQuantity(
        item,
        state.assemblyCount,
        state.assemblyLength,
        action.parallelRuns,
        1,
        0
      ),
    })),
  })),
  on(AssemblyItemsAction.assemblyItemHowManyChanged, (state, action) => {
    const items: AssemblyItem[] = cloneDeep(state.assemblyItems);
    const item = items.find((item) => item.assemblyItemId === action.assemblyItemId);

    item.quantity = action.count;
    const header = findSelectedStageHeader(state);
    item.totalQuantity = calculateAssemblyItemTotalQuantity(
      item,
      state.assemblyCount,
      state.assemblyLength,
      header ? header.numberOfRuns : state.numberOfRuns,
      header?.lengthMultiplier ?? 1,
      header?.lengthAddition ?? 0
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
      const header = findSelectedStageHeader(state);
      item.totalQuantity = calculateAssemblyItemTotalQuantity(
        item,
        state.assemblyCount,
        state.assemblyLength,
        header ? header.numberOfRuns : state.numberOfRuns,
        header?.lengthMultiplier ?? 1,
        header?.lengthAddition ?? 0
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

    const header = findSelectedStageHeader(state);
    item.totalQuantity = calculateAssemblyItemTotalQuantity(
      item,
      state.assemblyCount,
      state.assemblyLength,
      header ? header.numberOfRuns : state.numberOfRuns,
      header?.lengthMultiplier ?? 1,
      header?.lengthAddition ?? 0
    );

    var assemblyChanges = trackComponentUpdated(state.assemblyChanges, {
      lineItemId: item.assemblyItemId,
      calculationBaseType: action.calculationBase,
    });
    const newAssemblyType = AssemblyCalc.recalculateAssemblyTypeCalculationBase(items);
    return {
      ...state,
      assemblyChanges,
      contentCatalog: Catalog.EstimateAssembly,
      assemblyItems: items,
      assemblyType: newAssemblyType,
      isAllAbsoluteAssembly: AssemblyCalc.isAllAbsoluteAssembly(items),
      stageHeaders: state.selectedStageHeaderKey
        ? updateStageHeader(state.stageHeaders, state.selectedStageHeaderKey, { assemblyType: newAssemblyType })
        : state.stageHeaders,
    };
  }),
  on(AssemblyItemsAction.addedAssemblyItemDetailsLoaded, (state, action) => {
    const items: AssemblyItem[] = cloneDeep(state.assemblyItems);
    let addedItems: AssemblyItem[] = cloneDeep(action.item);
    let assemblyChanges: AssemblyChangeTracking = state.assemblyChanges;
    const header = findSelectedStageHeader(state);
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
        header ? header.numberOfRuns : state.numberOfRuns,
        header?.lengthMultiplier ?? 1,
        header?.lengthAddition ?? 0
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

    if (state.selectedStageHeaderKey) {
      return {
        ...state,
        assemblyItems: items,
        assemblyType: newAssemblyType,
        isAllAbsoluteAssembly: AssemblyCalc.isAllAbsoluteAssembly(items),
        stageHeaders: updateStageHeader(state.stageHeaders, state.selectedStageHeaderKey, {
          assemblyType: newAssemblyType,
        }),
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
      selectedStageHeaderKey: header.headerKey,
      stageHeaders: {
        ...state.stageHeaders,
        [state.assemblyCategory]: [...(state.stageHeaders[state.assemblyCategory] ?? []), header],
      },
    };
  }),
  on(AssemblyItemsAction.assemblyCustomItemAdded, (state, action) => {
    const items: AssemblyItem[] = cloneDeep(state.assemblyItems);
    const assemblyItem: AssemblyItem = cloneDeep(action.item);

    alignCalculationBase(action.item, state.assemblyType, state.annotationGroupId, state.isExistingAssembly);

    assemblyItem.frequency = 1;
    assemblyItem.quantity = 1;

    const header = findSelectedStageHeader(state);
    assemblyItem.totalQuantity = calculateAssemblyItemTotalQuantity(
      assemblyItem,
      state.assemblyCount,
      state.assemblyLength,
      header ? header.numberOfRuns : state.numberOfRuns,
      header?.lengthMultiplier ?? 1,
      header?.lengthAddition ?? 0
    );
    items.unshift(assemblyItem);

    const assemblyChanges = trackComponentAdded(state.assemblyChanges, assemblyItem);
    const newAssemblyType = AssemblyCalc.recalculateAssemblyTypeCalculationBase(items);
    const isAllAbsoluteAssembly = AssemblyCalc.isAllAbsoluteAssembly(items);
    const isSpecializedCategory =
      state.assemblyCategory === AssemblyCategory.SpecializedAccessories ||
      state.assemblyCategory === AssemblyCategory.SpecializedWiring;

    if (state.selectedStageHeaderKey) {
      return {
        ...state,
        assemblyItems: items,
        assemblyType: newAssemblyType,
        isAllAbsoluteAssembly,
        stageHeaders: updateStageHeader(state.stageHeaders, state.selectedStageHeaderKey, {
          assemblyType: newAssemblyType,
        }),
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
        selectedStageHeaderKey: header.headerKey,
        stageHeaders: {
          ...state.stageHeaders,
          [state.assemblyCategory]: [...(state.stageHeaders[state.assemblyCategory] ?? []), header],
        },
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
    selectedStageHeaderKey: undefined,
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
        assemblyCount: undefined,
        assemblyLength: undefined,
        assemblyType: newAssemblyType,
      },
      selectedStageItem.category,
      selectedStageItem.id,
      selectedStageItem.description,
      true
    );
    return {
      ...state,
      assemblyItems: items,
      assemblyType: newAssemblyType,
      isAllAbsoluteAssembly: AssemblyCalc.isAllAbsoluteAssembly(items),
      assemblyCount: undefined,
      assemblyLength: undefined,
      selectedStageHeaderKey: header?.headerKey,
      stageHeaders: {
        ...state.stageHeaders,
        [selectedStageItem.category]: [...(state.stageHeaders[selectedStageItem.category] ?? []), header],
      },
    };
  }),
  on(AssemblyAction.specializedStageItemDetailsLoadFailure, (state) => ({
    ...state,
    assemblyItems: [],
  })),
  // Stage-specific (for accessories/wiring stage detail)
  on(AssemblyAction.stageCountChanged, (state, { count }) => {
    if (!state.selectedStageItem && !state.selectedStageHeaderKey) return state;
    const header = findSelectedStageHeader(state);
    const isWiring = state.assemblyCategory === AssemblyCategory.SpecializedWiring;
    return {
      ...state,
      assemblyCount: count,
      stageHeaders: state.selectedStageHeaderKey
        ? updateStageHeader(state.stageHeaders, state.selectedStageHeaderKey, { count })
        : state.stageHeaders,
      assemblyItems: state.assemblyItems.map((item) => {
        if (item.calculationBase !== CalculationBaseType.Count) {
          return { ...item, totalQuantity: item.totalQuantity ?? 0 };
        }
        return {
          ...item,
          totalQuantity: calculateAssemblyItemTotalQuantity(
            item,
            count,
            header.length ?? 0,
            header?.numberOfRuns ?? state.numberOfRuns,
            isWiring ? (header?.lengthMultiplier ?? state.lengthMultiplier) : 1,
            isWiring ? (header?.lengthAddition ?? state.lengthAddition) : 0
          ),
        };
      }),
    };
  }),
  on(AssemblyAction.stageLengthChanged, (state, { length }) => {
    if (!state.selectedStageItem && !state.selectedStageHeaderKey) return state;
    const header = findSelectedStageHeader(state);
    const isWiring = state.assemblyCategory === AssemblyCategory.SpecializedWiring;
    return {
      ...state,
      assemblyLength: length,
      stageHeaders: state.selectedStageHeaderKey
        ? updateStageHeader(state.stageHeaders, state.selectedStageHeaderKey, { length })
        : state.stageHeaders,
      assemblyItems: state.assemblyItems.map((item) => {
        if (item.calculationBase !== CalculationBaseType.Length) {
          return { ...item, totalQuantity: item.totalQuantity ?? 0 };
        }
        return {
          ...item,
          totalQuantity: calculateAssemblyItemTotalQuantity(
            item,
            header.count ?? 0,
            length,
            header?.numberOfRuns ?? state.numberOfRuns,
            isWiring ? (header?.lengthMultiplier ?? state.lengthMultiplier) : 1,
            isWiring ? (header?.lengthAddition ?? state.lengthAddition) : 0
          ),
        };
      }),
    };
  }),
  on(AssemblyAction.numberOfRunsChanged, (state, { numberOfRuns }) => {
    const header = findSelectedStageHeader(state);
    const isWiring = state.assemblyCategory === AssemblyCategory.SpecializedWiring;
    const updatedHeaders = state.selectedStageHeaderKey
      ? updateStageHeader(state.stageHeaders, state.selectedStageHeaderKey, { numberOfRuns: numberOfRuns })
      : state.stageHeaders;

    return {
      ...state,
      // Keep canonical runs value in sync with latest user intent.
      // Per-stage persistence still lives in stageHeaders via runsToFill.
      numberOfRuns,
      stageHeaders: updatedHeaders,
      assemblyItems: state.assemblyItems.map((item) => ({
        ...item,
        totalQuantity: calculateAssemblyItemTotalQuantity(
          item,
          header?.count,
          header?.length,
          numberOfRuns,
          isWiring ? (header?.lengthMultiplier ?? state.lengthMultiplier) : 1,
          isWiring ? (header?.lengthAddition ?? state.lengthAddition) : 0
        ),
      })),
    };
  }),
  on(AssemblyAction.lengthMultiplierChanged, (state, { lengthMultiplier }) => {
    const header = findSelectedStageHeader(state);
    const updatedHeaders = state.selectedStageHeaderKey
      ? updateStageHeader(state.stageHeaders, state.selectedStageHeaderKey, { lengthMultiplier: lengthMultiplier })
      : state.stageHeaders;

    return {
      ...state,
      lengthMultiplier,
      stageHeaders: updatedHeaders,
      assemblyItems: state.assemblyItems.map((item) => ({
        ...item,
        totalQuantity: calculateAssemblyItemTotalQuantity(
          item,
          header?.count,
          header?.length,
          header?.numberOfRuns ?? state.numberOfRuns,
          lengthMultiplier,
          header?.lengthAddition ?? state.lengthAddition
        ),
      })),
    };
  }),
  on(AssemblyAction.lengthAdditionChanged, (state, { lengthAddition }) => {
    const header = findSelectedStageHeader(state);
    const updatedHeaders = state.selectedStageHeaderKey
      ? updateStageHeader(state.stageHeaders, state.selectedStageHeaderKey, { lengthAddition: lengthAddition })
      : state.stageHeaders;

    return {
      ...state,
      lengthAddition,
      stageHeaders: updatedHeaders,
      assemblyItems: state.assemblyItems.map((item) => ({
        ...item,
        totalQuantity: calculateAssemblyItemTotalQuantity(
          item,
          header?.count,
          header?.length,
          header?.numberOfRuns ?? state.numberOfRuns,
          header?.lengthMultiplier ?? state.lengthMultiplier,
          lengthAddition
        ),
      })),
    };
  }),
  on(AssemblyAction.stageItemAddedToPreview, (state, action) => {
    // If in stage context (selectedStageHeaderKey exists), mark the header as committed.
    // Otherwise (base assembly Add), create a new committed header.
    let updatedHeaders = state.stageHeaders;
    if (state.selectedStageHeaderKey) {
      updatedHeaders = updateStageHeader(updatedHeaders, state.selectedStageHeaderKey, { isEditing: false });
    } else {
      const category = state.assemblyCategory ?? AssemblyCategory.SpecializedBase;
      const header = createStageHeader(
        state,
        category,
        action.itemId,
        state.specializedAssemblyDescription,
        false,
        action.totalPrice ?? 0,
        action.totalLabor ?? 0
      );
      updatedHeaders = {
        ...updatedHeaders,
        [category]: [...(updatedHeaders[category] ?? []), header],
      };
    }

    //Calculate preview total price and labor by summing the totals of all stage headers committed and in preview
    const allHeaders = Object.values(updatedHeaders).flat();
    const previewTotalPrice = allHeaders.reduce((sum, h) => sum + h.totalPrice, 0);
    const previewTotalLabor = allHeaders.reduce((sum, h) => sum + h.totalLabor, 0);

    const currentCategory = state.assemblyCategory;

    const committedItems: SpecializedPreviewAssemblyItem[] = (state.assemblyItems ?? []).map((item) => ({
      ...item,
      assemblyCategory: currentCategory,
      count: state.assemblyCount,
      length: state.assemblyLength,
      lengthMultiplier: currentCategory === AssemblyCategory.SpecializedWiring ? state.lengthMultiplier : undefined,
      lengthAddition: currentCategory === AssemblyCategory.SpecializedWiring ? state.lengthAddition : undefined,
      parallelRuns: currentCategory === AssemblyCategory.SpecializedBase ? state.numberOfRuns : undefined,
      runsToFill: currentCategory !== AssemblyCategory.SpecializedBase ? state.numberOfRuns : undefined,
    }));

    return {
      ...state,
      previewItems: cloneDeep([...state.previewItems, ...committedItems]),
      assemblyItems: [],
      assemblyCount: undefined,
      assemblyLength: undefined,
      selectedStageItem: undefined,
      selectedStageHeaderKey: undefined,
      stageHeaders: updatedHeaders,
      previewTotalPrice,
      previewTotalLabor,
    };
  }),
  on(AssemblyAction.stagePriceAndLaborCalculated, (state, action) => ({
    ...state,
    stageHeaders: state.selectedStageHeaderKey
      ? updateStageHeader(state.stageHeaders, state.selectedStageHeaderKey, {
          totalPrice: action.totalPrice,
          totalLabor: action.totalLabor,
        })
      : state.stageHeaders,
  })),
  on(AssemblyAction.specializedStageItemDeselected, (state) => {
    const listId = state.selectedStageItem?.listId;
    const listItem = listId
      ? state.specializedItems.find(
          (item) => item.id === listId && item.contentType === SpecializedItemContentType.List
        )
      : undefined;

    return {
      ...state,
      selectedStageItem: listItem,
      assemblyCount: undefined,
      assemblyLength: undefined,
      assemblyItems: [],
      stageHeaders: state.selectedStageHeaderKey
        ? removeStageHeader(state.stageHeaders, state.selectedStageHeaderKey)
        : state.stageHeaders,
      selectedStageHeaderKey: undefined,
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
  const safeParallelRuns = parallelRuns > 0 ? parallelRuns : 1;
  const safelengthMultiplier = lengthMultiplier > 0 ? lengthMultiplier : 1;
  const safelengthAddition =
    typeof lengthAddition === 'number' && !Number.isNaN(lengthAddition) && lengthAddition >= 0
      ? lengthAddition
      : 0;
  const safeFrequency = item.frequency > 0 ? item.frequency : 1;
  const ratio = (item.quantity ?? 0) / safeFrequency;

  if (item.calculationBase === CalculationBaseType.Count) {
    const safeCount = typeof assemblyCount === 'number' && !Number.isNaN(assemblyCount) ? assemblyCount : 0;
    return safeCount * ratio * safeParallelRuns;
  }

  if (item.calculationBase === CalculationBaseType.Length) {
    const safeLength = typeof assemblyLength === 'number' && !Number.isNaN(assemblyLength) ? assemblyLength : 0;
    return (safeLength + safelengthAddition) * ratio * safeParallelRuns * safelengthMultiplier;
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
  isEditing: boolean,
  totalPrice = 0,
  totalLabor = 0
): StageHeader => ({
  headerKey: Guid.create().toString(),
  assemblyHeaderId: headerId,
  description,
  count: state.assemblyCount,
  length: state.assemblyLength,
  numberOfRuns: state.numberOfRuns,
  lengthMultiplier: state.lengthMultiplier,
  lengthAddition: state.lengthAddition,
  category,
  assemblyType: state.assemblyType,
  totalPrice,
  totalLabor,
  isEditing,
});

/** Update a specific header in the stageHeaders map by its headerKey */
const updateStageHeader = (
  stageHeaders: StageHeadersMap,
  headerKey: string,
  updates: Partial<StageHeader>
): StageHeadersMap => {
  const result: StageHeadersMap = {};
  for (const [category, headers] of Object.entries(stageHeaders)) {
    result[category] = headers.map((h) => (h.headerKey === headerKey ? { ...h, ...updates } : h));
  }
  return result;
};

/** Remove a header from the stageHeaders map by its headerKey */
const removeStageHeader = (stageHeaders: StageHeadersMap, headerKey: string): StageHeadersMap => {
  const result: StageHeadersMap = {};
  for (const [category, headers] of Object.entries(stageHeaders)) {
    const filtered = headers.filter((h) => h.headerKey !== headerKey);
    if (filtered.length > 0) {
      result[category] = filtered;
    }
  }
  return result;
};

/** Find the selected stage header */
const findSelectedStageHeader = (state: AssemblyTakeoffState): StageHeader | undefined => {
  if (!state.selectedStageHeaderKey) return undefined;
  for (const headers of Object.values(state.stageHeaders)) {
    const found = headers.find((h) => h.headerKey === state.selectedStageHeaderKey);
    if (found) return found;
  }
  return undefined;
};

const getLatestHeaderNumberOfRuns = (state: AssemblyTakeoffState, category: AssemblyCategory): number | undefined => {
  const headers = state.stageHeaders[category] ?? [];
  if (headers.length === 0) return undefined;
  return headers[headers.length - 1]?.numberOfRuns;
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
