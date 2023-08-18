import { AssemblyType, Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { createReducer, on } from '@ngrx/store';
import * as AssemblyTakeoffAction from './assembly-takeoff.actions';
import * as CoreTakeoffAction from '@hcworkspace/hcui/takeoff/core/data-access';
import { AssemblyContentItem } from '@hcworkspace/hcui/takeoff/assemblies/model';
import cloneDeep from 'lodash/cloneDeep';
import * as AssemblyCalc from '@hcworkspace/hcui/takeoff/assemblies/util';
export const ASSEMBLY_TAKEOFF_FEATURE_KEY = 'assemblyTakeoff';

export interface AssemblyTakeoffState {
  contentCatalog: string;
  assemblyType: AssemblyType | undefined;
  assemblyItems: AssemblyContentItem[] | undefined;
  assemblyCount: number;
  assemblyLength: number;
}

export const initialState: AssemblyTakeoffState = {
  contentCatalog: undefined,
  assemblyType: undefined,
  assemblyItems: undefined,
  assemblyCount: undefined,
  assemblyLength: undefined,
};

export interface AssemblyTakeoffPartialState {
  readonly [ASSEMBLY_TAKEOFF_FEATURE_KEY]: AssemblyTakeoffState;
}

export const assemblyTakeoffReducer = createReducer(
  initialState,
  on(AssemblyTakeoffAction.contentSelected, AssemblyTakeoffAction.takeoffAssemblyContent, (state, action) => ({
    ...state,
    contentCatalog: action.catalog,
  })),
  on(AssemblyTakeoffAction.assemblyDetailsLoaded, (state, action) => ({
    ...state,
    assemblyType: action.details.assemblyType,
    assemblyItems: action.details.assemblyItems.map((item) => {
      return {
        ...item,
        totalQuantity: 0,
        priceQuantity: !isNaN(item.priceQuantity) && item.priceQuantity ? item.priceQuantity : 1,
        laborQuantity: !isNaN(item.laborQuantity) && item.laborQuantity ? item.laborQuantity : 1,
      };
    }),
  })),
  on(AssemblyTakeoffAction.assemblyCountChanged, (state, action) => ({
    ...state,
    assemblyCount: action.count,
    assemblyItems: state.assemblyItems.map((item) => {
      if (!Number.isNaN(action.count) && item.measureType === ItemMeasureType.Count)
        return { ...item, totalQuantity: (item.quantity * action.count) / item.assemblyItemFrequency };
      return { ...item, totalQuantity: item.totalQuantity ?? 0 };
    }),
  })),
  on(AssemblyTakeoffAction.assemblyLengthChanged, (state, action) => ({
    ...state,
    assemblyLength: action.length,
    assemblyItems: state.assemblyItems.map((item) => {
      if (!Number.isNaN(action.length) && item.measureType === ItemMeasureType.Length)
        return { ...item, totalQuantity: (item.quantity * action.length) / item.assemblyItemFrequency };
      return { ...item, totalQuantity: item.totalQuantity ?? 0 };
    }),
  })),
  on(AssemblyTakeoffAction.assemblyItemHowManyChanged, (state, action) => {
    const items = cloneDeep(state.assemblyItems);
    const item = items.find((item) => item.itemId === action.itemId);

    if (!!item) {
      if (item.measureType == ItemMeasureType.Count) {
        item.totalQuantity = AssemblyCalc.calculateCountBasedTotalQuantity(
          action.count,
          state.assemblyCount,
          item.assemblyItemFrequency
        );
      } else if (item.measureType == ItemMeasureType.Length) {
        item.totalQuantity = AssemblyCalc.calculateLengthBasedTotalQuantity(
          action.count,
          state.assemblyLength,
          item.assemblyItemFrequency
        );
      }
      item.quantity = action.count;
      item.quantityManuallyChanged = true;
    }

    return {
      ...state,
      contentCatalog: Catalog.Custom,
      assemblyItems: items,
    };
  }),
  on(AssemblyTakeoffAction.assemblyItemHowOftenChanged, (state, action) => {
    const items = cloneDeep(state.assemblyItems);
    const item = items.find((item) => item.itemId === action.itemId);

    if (!!item) {
      item.assemblyItemFrequency = action.frequency;
      item.assemblyItemFrequencyManuallyChanged = true;

      if (item.measureType == ItemMeasureType.Length) {
        item.totalQuantity = AssemblyCalc.calculateLengthBasedTotalQuantity(
          item.quantity,
          state.assemblyLength,
          action.frequency
        );
      } else if (item.measureType == ItemMeasureType.Count) {
        item.totalQuantity = AssemblyCalc.calculateCountBasedTotalQuantity(
          item.quantity,
          state.assemblyCount,
          action.frequency
        );
      }
    }

    return {
      ...state,
      contentCatalog: Catalog.Custom,
      assemblyItems: items,
    };
  }),
  on(AssemblyTakeoffAction.assemblyItemMeasureTypeChanged, (state, action) => {
    const items = cloneDeep(state.assemblyItems);
    const item = items.find((item) => item.itemId === action.itemId);

    if (!!item) {
      let totalQuantity = 0;
      if (action.measureType === ItemMeasureType.Count) {
        totalQuantity = AssemblyCalc.calculateCountBasedTotalQuantity(
          item.quantity,
          state.assemblyCount,
          item.assemblyItemFrequency
        );
      } else if (action.measureType === ItemMeasureType.Length) {
        totalQuantity = AssemblyCalc.calculateLengthBasedTotalQuantity(
          item.quantity,
          state.assemblyLength,
          item.assemblyItemFrequency
        );
      }

      item.measureType = action.measureType;
      item.totalQuantity = totalQuantity;
    }

    return {
      ...state,
      contentCatalog: Catalog.Custom,
      assemblyItems: items,
      assemblyType: AssemblyCalc.recalculateAssemblyType(items),
    };
  }),
  on(AssemblyTakeoffAction.assemblyItemDetailsLoaded, (state, action) => {
    const items = cloneDeep(state.assemblyItems);
    const assemblyItem = {
      ...action.item,
      totalQuantity: 0,
      priceQuantity: action.item.priceQuantity ?? 1,
      laborQuantity: action.item.laborQuantity ?? 1,
      assemblyItemFrequency: 1,
      quantity: action.item.quantity ?? 1,
    };

    let totalQuantity = 0;
    if (assemblyItem.measureType === ItemMeasureType.Count) {
      totalQuantity = AssemblyCalc.calculateCountBasedTotalQuantity(
        assemblyItem.quantity,
        state.assemblyCount,
        assemblyItem.assemblyItemFrequency
      );
    } else if (assemblyItem.measureType === ItemMeasureType.Length) {
      totalQuantity = AssemblyCalc.calculateLengthBasedTotalQuantity(
        assemblyItem.quantity,
        state.assemblyLength,
        assemblyItem.assemblyItemFrequency
      );
    }

    assemblyItem.totalQuantity = totalQuantity;

    items.unshift(assemblyItem);

    return {
      ...state,
      assemblyItems: items,
      assemblyType: AssemblyCalc.recalculateAssemblyType(items),
      contentCatalog: Catalog.Custom,
    };
  }),
  on(AssemblyTakeoffAction.assemblyCustomItemAdded, (state, action) => {
    const items = cloneDeep(state.assemblyItems);
    const assemblyItem = cloneDeep(action.item);

    let totalQuantity = 0;
    if (assemblyItem.measureType === ItemMeasureType.Count) {
      totalQuantity = AssemblyCalc.calculateCountBasedTotalQuantity(
        assemblyItem.quantity,
        state.assemblyCount,
        assemblyItem.assemblyItemFrequency
      );
    } else if (assemblyItem.measureType === ItemMeasureType.Length) {
      totalQuantity = AssemblyCalc.calculateLengthBasedTotalQuantity(
        assemblyItem.quantity,
        state.assemblyLength,
        assemblyItem.assemblyItemFrequency
      );
    }
    assemblyItem.totalQuantity = totalQuantity;

    items.unshift(assemblyItem);

    return {
      ...state,
      contentCatalog: Catalog.Custom,
      assemblyItems: items,
      assemblyType: AssemblyCalc.recalculateAssemblyType(items),
    };
  }),
  on(AssemblyTakeoffAction.assemblyItemDeleted, (state, action) => {
    const assemblyItems = state.assemblyItems.filter((assemblyItem) => assemblyItem.itemId !== action.itemId);

    return {
      ...state,
      contentCatalog: Catalog.Custom,
      assemblyItems: [...assemblyItems],
      assemblyType: AssemblyCalc.recalculateAssemblyType(assemblyItems),
    };
  }),
  on(CoreTakeoffAction.updateTakeoffDescription, (state, action) => ({
    ...state,
    contentCatalog: Catalog.Custom,
  }))
);
