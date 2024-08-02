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
  isCTAssemblyItemsEnhancementsEnabled: boolean;
  isAllAbsoluteAssembly: boolean; // Prevents saving all absolute assemblies in the db until proper support is added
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
  isCTAssemblyItemsEnhancementsEnabled: false,
  isAllAbsoluteAssembly: false,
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

      if (state.isCTAssemblyItemsEnhancementsEnabled) {
        const calculationBase = getCalculationBase(item);
        if (calculationBase === CalculationBaseType.Count) {
          if (typeof action.assembly.count === 'number' && !Number.isNaN(action.assembly.count)) {
            totalQuantity = (item.quantity * action.assembly.count) / item.frequency;
          } else {
            totalQuantity = 0;
          }
        }

        if (calculationBase === CalculationBaseType.Length) {
          if (typeof action.assembly.length === 'number' && !Number.isNaN(action.assembly.length)) {
            totalQuantity = (item.quantity * action.assembly.length) / item.frequency;
          } else {
            totalQuantity = 0;
          }
        }

        if (calculationBase === CalculationBaseType.Absolute) {
          totalQuantity = item.quantity;
        }

        return {
          ...item,
          calculationBase: calculationBase,
          totalQuantity: totalQuantity,
          priceQuantity: !isNaN(item.priceQuantity) && item.priceQuantity ? item.priceQuantity : 1,
          laborQuantity: !isNaN(item.laborQuantity) && item.laborQuantity ? item.laborQuantity : 1,
        };
      } else {
        if (item.measureType === ItemMeasureType.Count) {
          if (typeof action.assembly.count === 'number' && !Number.isNaN(action.assembly.count)) {
            totalQuantity = (item.quantity * action.assembly.count) / item.frequency;
          } else {
            totalQuantity = 0;
          }
        }

        if (item.measureType === ItemMeasureType.Length) {
          if (typeof action.assembly.length === 'number' && !Number.isNaN(action.assembly.length)) {
            totalQuantity = (item.quantity * action.assembly.length) / item.frequency;
          } else {
            totalQuantity = 0;
          }
        }

        return {
          ...item,
          totalQuantity: totalQuantity,
          priceQuantity: !isNaN(item.priceQuantity) && item.priceQuantity ? item.priceQuantity : 1,
          laborQuantity: !isNaN(item.laborQuantity) && item.laborQuantity ? item.laborQuantity : 1,
        };
      }
    }),
  })),
  on(AssemblyAction.assemblyCountChanged, (state, action) => ({
    ...state,
    assemblyCount: action.count,
    assemblyItems: (state.assemblyItems ?? []).map((item) => {
      let totalQuantity = item.totalQuantity ?? 0;

      if (state.isCTAssemblyItemsEnhancementsEnabled) {
        if (item.calculationBase === CalculationBaseType.Count) {
          if (typeof action.count === 'number' && !Number.isNaN(action.count)) {
            totalQuantity = (item.quantity * action.count) / item.frequency;
          } else {
            totalQuantity = 0;
          }
        }
      } else {
        if (item.measureType === ItemMeasureType.Count) {
          if (typeof action.count === 'number' && !Number.isNaN(action.count)) {
            totalQuantity = (item.quantity * action.count) / item.frequency;
          } else {
            totalQuantity = 0;
          }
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

      //CalculationBase is used only when CT_AssemblyItemsEnhancements is enabled
      if (state.isCTAssemblyItemsEnhancementsEnabled) {
        if (item.calculationBase === CalculationBaseType.Length) {
          if (typeof action.length === 'number' && !Number.isNaN(action.length)) {
            totalQuantity = (item.quantity * action.length) / item.frequency;
          } else {
            totalQuantity = 0;
          }
        }
      } else {
        if (item.measureType === ItemMeasureType.Length) {
          if (typeof action.length === 'number' && !Number.isNaN(action.length)) {
            totalQuantity = (item.quantity * action.length) / item.frequency;
          } else {
            totalQuantity = 0;
          }
        }
      }

      return { ...item, totalQuantity: totalQuantity };
    }),
  })),
  on(AssemblyItemsAction.assemblyItemHowManyChanged, (state, action) => {
    const items: AssemblyItem[] = cloneDeep(state.assemblyItems);
    const item = items.find((item) => item.assemblyItemId === action.assemblyItemId);

    if (!!item) {
      //CalculationBase is used only when CT_AssemblyItemsEnhancements is enabled
      if (state.isCTAssemblyItemsEnhancementsEnabled) {
        if (item.calculationBase === CalculationBaseType.Count) {
          item.totalQuantity = AssemblyCalc.calculateCountBasedTotalQuantity(
            action.count,
            state.assemblyCount,
            item.frequency
          );
        } else if (item.calculationBase === CalculationBaseType.Length) {
          item.totalQuantity = AssemblyCalc.calculateLengthBasedTotalQuantity(
            action.count,
            state.assemblyLength,
            item.frequency
          );
        } else if (item.calculationBase == CalculationBaseType.Absolute) {
          item.totalQuantity = action.count;
        }
      } else {
        if (item.measureType === ItemMeasureType.Count) {
          item.totalQuantity = AssemblyCalc.calculateCountBasedTotalQuantity(
            action.count,
            state.assemblyCount,
            item.frequency
          );
        } else if (item.measureType === ItemMeasureType.Length) {
          item.totalQuantity = AssemblyCalc.calculateLengthBasedTotalQuantity(
            action.count,
            state.assemblyLength,
            item.frequency
          );
        }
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

      //CalculationBase is used only when CT_AssemblyItemsEnhancements is enabled
      if (state.isCTAssemblyItemsEnhancementsEnabled) {
        if (item.calculationBase === CalculationBaseType.Length) {
          item.totalQuantity = AssemblyCalc.calculateLengthBasedTotalQuantity(
            item.quantity,
            state.assemblyLength,
            action.frequency
          );
        } else if (item.calculationBase === CalculationBaseType.Count) {
          item.totalQuantity = AssemblyCalc.calculateCountBasedTotalQuantity(
            item.quantity,
            state.assemblyCount,
            action.frequency
          );
        }
      } else {
        if (item.measureType === ItemMeasureType.Length) {
          item.totalQuantity = AssemblyCalc.calculateLengthBasedTotalQuantity(
            item.quantity,
            state.assemblyLength,
            action.frequency
          );
        } else if (item.measureType === ItemMeasureType.Count) {
          item.totalQuantity = AssemblyCalc.calculateCountBasedTotalQuantity(
            item.quantity,
            state.assemblyCount,
            action.frequency
          );
        }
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
  on(AssemblyItemsAction.assemblyItemCalculationBaseChanged, (state, action) => {
    const items: AssemblyItem[] = cloneDeep(state.assemblyItems);
    const item = items.find((item) => item.assemblyItemId === action.assemblyItemId);

    //Handle the case where the assembly only contains Absolute items ?
    if (!!item) {
      let totalQuantity = 0;

      if (action.calculationBase === CalculationBaseType.Count) {
        totalQuantity = AssemblyCalc.calculateCountBasedTotalQuantity(
          item.quantity,
          state.assemblyCount,
          item.frequency
        );
      } else if (action.calculationBase === CalculationBaseType.Length) {
        totalQuantity = AssemblyCalc.calculateLengthBasedTotalQuantity(
          item.quantity,
          state.assemblyLength,
          item.frequency
        );
      } else if (action.calculationBase === CalculationBaseType.Absolute) {
        //Set the frequency to 1 and reset the manually changed flag
        item.frequency = 1;
        item.frequencyManuallyChanged = false;
        totalQuantity = item.quantity;
      }

      item.calculationBase = action.calculationBase;
      item.totalQuantity = totalQuantity;
    }

    return {
      ...state,
      contentCatalog: Catalog.EstimateAssembly,
      assemblyItems: items,
      assemblyType: AssemblyCalc.recalculateAssemblyTypeCalculationBase(items),
      isAllAbsoluteAssembly: AssemblyCalc.isAllAbsoluteAssembly(items),
    };
  }),
  on(AssemblyItemsAction.assemblyItemDetailsLoaded, (state, action) => {
    const items: AssemblyItem[] = cloneDeep(state.assemblyItems);

    //Set the calculation base if CT_AssemblyItemsEnhancements is enabled
    if (state.isCTAssemblyItemsEnhancementsEnabled) {
      action.item.calculationBase = getCalculationBase(action.item);
      alignCalculationBase(action.item, state.assemblyType, state.annotationGroupId, state.isExistingAssembly, state.isRecommendedAssembly);
    } else {
      alignItemMeasureType(action.item, state.assemblyType, state.annotationGroupId, state.isExistingAssembly, state.isRecommendedAssembly);
    }

    const assemblyItem: AssemblyItem = {
      ...action.item,
      totalQuantity: 0,
      priceQuantity: action.item.priceQuantity ?? 1,
      laborQuantity: action.item.laborQuantity ?? 1,
      frequency: 1,
      quantity: action.item.quantity ?? 1,
    };

    let totalQuantity = 0;
    
    if (state.isCTAssemblyItemsEnhancementsEnabled) {
      //If the calculation base is count, use the assembly count, otherwise use the assembly length
      const measurementCount = assemblyItem.calculationBase === CalculationBaseType.Count ? state.assemblyCount : state.assemblyLength;
      totalQuantity = AssemblyCalc.calculateCountBasedTotalQuantity(assemblyItem.quantity, measurementCount, assemblyItem.frequency);
    } else {
      const measureType = assemblyItem.measureType === ItemMeasureType.Count ? state.assemblyCount : state.assemblyLength;
      totalQuantity = AssemblyCalc.calculateCountBasedTotalQuantity(assemblyItem.quantity, measureType, assemblyItem.frequency);
    }

    assemblyItem.totalQuantity = totalQuantity;

    items.unshift(assemblyItem);

    return {
      ...state,
      assemblyItems: items,
      assemblyType: state.isCTAssemblyItemsEnhancementsEnabled ? AssemblyCalc.recalculateAssemblyTypeCalculationBase(items) : AssemblyCalc.recalculateAssemblyType(items),
      contentCatalog: Catalog.EstimateAssembly,
      isAllAbsoluteAssembly: state.isCTAssemblyItemsEnhancementsEnabled ? AssemblyCalc.isAllAbsoluteAssembly(items) : false,
    };
  }),
  on(AssemblyItemsAction.assemblyCustomItemAdded, (state, action) => {
    const items: AssemblyItem[] = cloneDeep(state.assemblyItems);

    //Set the calculation base if CT_AssemblyItemsEnhancements is enabled
    if (state.isCTAssemblyItemsEnhancementsEnabled) {
      action.item.calculationBase = getCalculationBase(action.item);
      alignCalculationBase(action.item, state.assemblyType, state.annotationGroupId, state.isExistingAssembly, state.isRecommendedAssembly);
    } else {
      alignItemMeasureType(action.item, state.assemblyType, state.annotationGroupId, state.isExistingAssembly, state.isRecommendedAssembly);
    }

    const assemblyItem: AssemblyItem = cloneDeep(action.item);
    assemblyItem.frequency = 1;
    assemblyItem.quantity = 1;

    let totalQuantity = 0;

    if (state.isCTAssemblyItemsEnhancementsEnabled) {
      //If the calculation base is count, use the assembly count, otherwise use the assembly length
      const measurementCount = assemblyItem.calculationBase === CalculationBaseType.Count ? state.assemblyCount : state.assemblyLength;
      totalQuantity = AssemblyCalc.calculateCountBasedTotalQuantity(assemblyItem.quantity, measurementCount, assemblyItem.frequency);
    } else {
      const measureType = assemblyItem.measureType === ItemMeasureType.Count ? state.assemblyCount : state.assemblyLength;
      totalQuantity = AssemblyCalc.calculateCountBasedTotalQuantity(assemblyItem.quantity, measureType, assemblyItem.frequency);
    }

    assemblyItem.totalQuantity = totalQuantity;

    items.unshift(assemblyItem);

    return {
      ...state,
      contentCatalog: Catalog.EstimateAssembly,
      assemblyItems: items,
      assemblyType: state.isCTAssemblyItemsEnhancementsEnabled ? AssemblyCalc.recalculateAssemblyTypeCalculationBase(items) : AssemblyCalc.recalculateAssemblyType(items),
      isAllAbsoluteAssembly: state.isCTAssemblyItemsEnhancementsEnabled ? AssemblyCalc.isAllAbsoluteAssembly(items) : false,
    };
  }),
  on(AssemblyItemsAction.assemblyItemDeleted, (state, action) => {
    const items = state.assemblyItems.filter(
      (assemblyItem) => assemblyItem.assemblyItemId !== action.assemblyItemId
    );

    return {
      ...state,
      contentCatalog: Catalog.EstimateAssembly,
      assemblyItems: [...items],
      assemblyType: state.isCTAssemblyItemsEnhancementsEnabled ? AssemblyCalc.recalculateAssemblyTypeCalculationBase(items) : AssemblyCalc.recalculateAssemblyType(items),
      isAllAbsoluteAssembly: state.isCTAssemblyItemsEnhancementsEnabled ? AssemblyCalc.isAllAbsoluteAssembly(items) : false,
    };
  }),
  on(CoreTakeoffAction.descriptionUpdated, (state, action) => ({
    ...state,
    contentCatalog: Catalog.EstimateAssembly,
  })),
  on(AssemblyItemsAction.assemblyItemsEnhancementsLoaded, (state, action) => ({
    ...state,
    isCTAssemblyItemsEnhancementsEnabled: action.assemblyItemsEnhancementsEnabled,
  }))
);

/**
 * When adding an item into an existing / recommended assembly that is linked to an annotation we must 
 * enforce the incoming item measure type to match that of the assembly when dealing with a count only or length only assembly
 * as we cannot change the assembly type once it is linked.
 */
const alignItemMeasureType = (item: AssemblyItem, assemblyType: AssemblyType, annotationGroupId: string,
  isExistingAssembly: boolean, isRecommendedAssembly: boolean) => {
  if (annotationGroupId && (isExistingAssembly || isRecommendedAssembly)) {
    if (assemblyType === AssemblyType.Count) {
      // All items must be count based
      item.measureType = ItemMeasureType.Count;
    }
    if (assemblyType === AssemblyType.Length) {
      // All items must be length based
      item.measureType = ItemMeasureType.Length;
    }
  }
};

/**
 * When adding an item into an existing / recommended assembly that is linked to an annotation we must 
 * enforce the incoming calculation base to match that of the assembly when dealing with a count only or length only assembly
 * as we cannot change the assembly type once it is linked.
 */
const alignCalculationBase = (item: AssemblyItem, assemblyType: AssemblyType, annotationGroupId: string,
  isExistingAssembly: boolean, isRecommendedAssembly: boolean) => {
  if (annotationGroupId && (isExistingAssembly || isRecommendedAssembly)) {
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

// TODO HON-27771 review implementation and usage after 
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
