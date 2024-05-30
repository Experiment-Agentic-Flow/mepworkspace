import { AssemblyType, CalculationBaseType, Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyItem } from '@hcworkspace/hcui/takeoff/assemblies/model';
import * as AssemblyCalc from '@hcworkspace/hcui/takeoff/assemblies/util';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import { createReducer, on } from '@ngrx/store';
import cloneDeep from 'lodash/cloneDeep';
import * as SharedAssemblyTakeoffAction from './shared/assembly-takeoff.actions';
import * as AssemblyAction from './assembly/assembly.actions';
import * as AssemblyItemsAction from './assembly-items/assembly-items.actions';
export const ASSEMBLY_TAKEOFF_FEATURE_KEY = 'assemblyTakeoff';

export interface AssemblyTakeoffState {
  contentCatalog: string;
  assemblyType: AssemblyType | undefined;
  assemblyItems: AssemblyItem[] | undefined;
  assemblyCount: number;
  assemblyLength: number;
  annotationGroupId: string;
  isExistingAssembly: boolean;
  isRecommendedAssembly: boolean;
}

export const initialState: AssemblyTakeoffState = {
  contentCatalog: undefined,
  assemblyType: undefined,
  assemblyItems: undefined,
  assemblyCount: undefined,
  assemblyLength: undefined,
  annotationGroupId: undefined,
  isExistingAssembly: false,
  isRecommendedAssembly: false,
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
    isRecommendedAssembly: false,
  })),
  on(SharedAssemblyTakeoffAction.takeoffRecommendedAssembly, (state, action) => ({
    ...state,
    contentCatalog: action.catalog,
    isExistingAssembly: false,
    isRecommendedAssembly: true,
  })),
  on(SharedAssemblyTakeoffAction.assemblySelectedForEdit, (state) => ({
    ...state,
    isExistingAssembly: true,
    isRecommendedAssembly: false,
  })),
  on(AssemblyAction.assemblyLoaded, (state, action) => ({
    ...state,
    assemblyCount: action.assembly.count,
    assemblyLength: action.assembly.length,
    assemblyType: action.assembly.assemblyType,
    annotationGroupId: action.assembly.annotationGroupId,
    assemblyItems: action.assembly.items.map((item) => {
      let totalQuantity = item.totalQuantity ?? 0;

      if (item.calculationBaseType === CalculationBaseType.Count) {
        if (typeof action.assembly.count === 'number' && !Number.isNaN(action.assembly.count)) {
          totalQuantity = (item.quantity * action.assembly.count) / item.frequency;
        } else {
          totalQuantity = 0;
        }
      }

      if (item.calculationBaseType === CalculationBaseType.Length) {
        if (typeof action.assembly.length === 'number' && !Number.isNaN(action.assembly.length)) {
          totalQuantity = (item.quantity * action.assembly.length) / item.frequency;
        } else {
          totalQuantity = 0;
        }
      }

      if (item.calculationBaseType === CalculationBaseType.Absolute) {
        totalQuantity = item.quantity;
      } 

      return {
        ...item,
        totalQuantity: totalQuantity,
        priceQuantity: !isNaN(item.priceQuantity) && item.priceQuantity ? item.priceQuantity : 1,
        laborQuantity: !isNaN(item.laborQuantity) && item.laborQuantity ? item.laborQuantity : 1,
      };
    }),
  })),
  on(AssemblyAction.assemblyCountChanged, (state, action) => ({
    ...state,
    assemblyCount: action.count,
    assemblyItems: (state.assemblyItems ?? []).map((item) => {
      let totalQuantity = item.totalQuantity ?? 0;
      if (item.calculationBaseType === CalculationBaseType.Count) {
        if (typeof action.count === 'number' && !Number.isNaN(action.count)) {
          totalQuantity = (item.quantity * action.count) / item.frequency;
        } else {
          totalQuantity = 0;
        }
      }

      return { ...item, totalQuantity: totalQuantity };
    }),
  })),
  on(AssemblyAction.assemblyLengthChanged, (state, action) => ({
    ...state,
    assemblyLength: action.length,
    assemblyItems: (state.assemblyItems ?? []).map((item) => {
      let totalQuantity = item.totalQuantity ?? 0;
      if (item.calculationBaseType === CalculationBaseType.Length) {
        if (typeof action.length === 'number' && !Number.isNaN(action.length)) {
          totalQuantity = (item.quantity * action.length) / item.frequency;
        } else {
          totalQuantity = 0;
        }
      }

      return { ...item, totalQuantity: totalQuantity };
    }),
  })),
  on(AssemblyItemsAction.assemblyItemHowManyChanged, (state, action) => {
    const items: AssemblyItem[] = cloneDeep(state.assemblyItems);
    const item = items.find((item) => item.assemblyItemId === action.assemblyItemId);

    if (!!item) {
      if (item.calculationBaseType == CalculationBaseType.Count) {
        item.totalQuantity = AssemblyCalc.calculateCountBasedTotalQuantity(
          action.count,
          state.assemblyCount,
          item.frequency
        );
      } else if (item.calculationBaseType == CalculationBaseType.Length) {
        item.totalQuantity = AssemblyCalc.calculateLengthBasedTotalQuantity(
          action.count,
          state.assemblyLength,
          item.frequency
        );
      } else if (item.calculationBaseType == CalculationBaseType.Absolute) {
        item.totalQuantity = action.count;
      }
      item.quantity = action.count;
      item.quantityManuallyChanged = true;
    }

    return {
      ...state,
      contentCatalog: Catalog.EstimateAssembly,
      assemblyItems: items,
    };
  }),
  on(AssemblyItemsAction.assemblyItemHowOftenChanged, (state, action) => {
    const items: AssemblyItem[] = cloneDeep(state.assemblyItems);
    const item = items.find((item) => item.assemblyItemId === action.assemblyItemId);

    if (!!item) {
      item.frequency = action.frequency;
      item.frequencyManuallyChanged = true;

      if (item.calculationBaseType == CalculationBaseType.Length) {
        item.totalQuantity = AssemblyCalc.calculateLengthBasedTotalQuantity(
          item.quantity,
          state.assemblyLength,
          action.frequency
        );
      } else if (item.calculationBaseType == CalculationBaseType.Count) {
        item.totalQuantity = AssemblyCalc.calculateCountBasedTotalQuantity(
          item.quantity,
          state.assemblyCount,
          action.frequency
        );
      } 
    }

    return {
      ...state,
      contentCatalog: Catalog.EstimateAssembly,
      assemblyItems: items,
    };
  }),
  on(AssemblyItemsAction.assemblyItemMeasureTypeChanged, (state, action) => {
    const items: AssemblyItem[] = cloneDeep(state.assemblyItems);
    const item = items.find((item) => item.assemblyItemId === action.assemblyItemId);

    if (!!item) {
      let totalQuantity = 0;
      if (action.measureType === ItemMeasureType.Count) {
        totalQuantity = AssemblyCalc.calculateCountBasedTotalQuantity(
          item.quantity,
          state.assemblyCount,
          item.frequency
        );
      } else if (action.measureType === ItemMeasureType.Length) {
        totalQuantity = AssemblyCalc.calculateLengthBasedTotalQuantity(
          item.quantity,
          state.assemblyLength,
          item.frequency
        );
      }

      item.measureType = action.measureType;
      item.totalQuantity = totalQuantity;
    }

    return {
      ...state,
      contentCatalog: Catalog.EstimateAssembly,
      assemblyItems: items,
      assemblyType: AssemblyCalc.recalculateAssemblyType(items),
    };
  }),
  on(AssemblyItemsAction.assemblyCalculationBaseTypeChanged, (state, action) => {
    const items: AssemblyItem[] = cloneDeep(state.assemblyItems);
    const item = items.find((item) => item.assemblyItemId === action.assemblyItemId);

    //Handle the case where the assembly only contains Absolute items ?
    if (!!item) {
      let totalQuantity = 0;
      if (action.calculationBaseType === CalculationBaseType.Count) {
        totalQuantity = AssemblyCalc.calculateCountBasedTotalQuantity(
          item.quantity,
          state.assemblyCount,
          item.frequency
        );
      } else if (action.calculationBaseType === CalculationBaseType.Length) {
        totalQuantity = AssemblyCalc.calculateLengthBasedTotalQuantity(
          item.quantity,
          state.assemblyLength,
          item.frequency
        );
      } else if (action.calculationBaseType === CalculationBaseType.Absolute) {
        item.frequency = 1;
        totalQuantity = item.quantity;
      }

      item.calculationBaseType = action.calculationBaseType;
      item.totalQuantity = totalQuantity;
    }

    return {
      ...state,
      contentCatalog: Catalog.EstimateAssembly,
      assemblyItems: items,
      assemblyType: AssemblyCalc.recalculateAssemblyTypeNew(items),
    };
  }),
  on(AssemblyItemsAction.assemblyItemDetailsLoaded, (state, action) => {
    const items: AssemblyItem[] = cloneDeep(state.assemblyItems);
    alignCalculationBaseType(action.item, state.assemblyType, state.annotationGroupId, state.isExistingAssembly, state.isRecommendedAssembly);
    
    const assemblyItem: AssemblyItem = {
      ...action.item,
      totalQuantity: 0,
      priceQuantity: action.item.priceQuantity ?? 1,
      laborQuantity: action.item.laborQuantity ?? 1,
      frequency: 1,
      quantity: action.item.quantity ?? 1,
    };

    let totalQuantity = 0;
    if (assemblyItem.calculationBaseType === CalculationBaseType.Count) {
      totalQuantity = AssemblyCalc.calculateCountBasedTotalQuantity(
        assemblyItem.quantity,
        state.assemblyCount,
        assemblyItem.frequency
      );
    } else if (assemblyItem.calculationBaseType === CalculationBaseType.Length) {
      totalQuantity = AssemblyCalc.calculateLengthBasedTotalQuantity(
        assemblyItem.quantity,
        state.assemblyLength,
        assemblyItem.frequency
      );
    }

    assemblyItem.totalQuantity = totalQuantity;

    items.unshift(assemblyItem);

    return {
      ...state,
      assemblyItems: items,
      assemblyType: AssemblyCalc.recalculateAssemblyType(items),
      contentCatalog: Catalog.EstimateAssembly,
    };
  }),
  on(AssemblyItemsAction.assemblyCustomItemAdded, (state, action) => {
    const items: AssemblyItem[] = cloneDeep(state.assemblyItems);
    alignCalculationBaseType(action.item, state.assemblyType, state.annotationGroupId, state.isExistingAssembly, state.isRecommendedAssembly);

    const assemblyItem: AssemblyItem = cloneDeep(action.item);
    assemblyItem.frequency = 1;
    assemblyItem.quantity = 1;

    let totalQuantity = 0;
    if (assemblyItem.calculationBaseType === CalculationBaseType.Count) {
      totalQuantity = AssemblyCalc.calculateCountBasedTotalQuantity(
        assemblyItem.quantity,
        state.assemblyCount,
        assemblyItem.frequency
      );
    } else if (assemblyItem.calculationBaseType === CalculationBaseType.Length) {
      totalQuantity = AssemblyCalc.calculateLengthBasedTotalQuantity(
        assemblyItem.quantity,
        state.assemblyLength,
        assemblyItem.frequency
      );
    }
    assemblyItem.totalQuantity = totalQuantity;

    items.unshift(assemblyItem);

    return {
      ...state,
      contentCatalog: Catalog.EstimateAssembly,
      assemblyItems: items,
      assemblyType: AssemblyCalc.recalculateAssemblyType(items),
    };
  }),
  on(AssemblyItemsAction.assemblyItemDeleted, (state, action) => {
    const assemblyItems = state.assemblyItems.filter(
      (assemblyItem) => assemblyItem.assemblyItemId !== action.assemblyItemId
    );

    return {
      ...state,
      contentCatalog: Catalog.EstimateAssembly,
      assemblyItems: [...assemblyItems],
      assemblyType: AssemblyCalc.recalculateAssemblyType(assemblyItems),
    };
  }),
  on(CoreTakeoffAction.descriptionUpdated, (state, action) => ({
    ...state,
    contentCatalog: Catalog.EstimateAssembly,
  }))
);

/**
 * When adding an item into an existing / recommended assembly that is linked to an annotation we must 
 * enforce the incoming item measure type to match that of the assembly when dealing with a count only or length only assembly
 * as we cannot change the assembly type once it is linked.
 */
const alignCalculationBaseType = (item: AssemblyItem, assemblyType: AssemblyType, annotationGroupId: string, isExistingAssembly: boolean, isRecommendedAssembly: boolean) => {
  if (annotationGroupId && (isExistingAssembly || isRecommendedAssembly)) {
    if (assemblyType === AssemblyType.Count) {
      item.calculationBaseType = CalculationBaseType.Count; // All items must be count based
    }
    if (assemblyType === AssemblyType.Length) {
      item.calculationBaseType = CalculationBaseType.Length; // All items must be length based
    }
  }
};
