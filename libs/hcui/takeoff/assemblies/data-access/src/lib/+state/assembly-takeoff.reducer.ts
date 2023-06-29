import { AssemblyType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { createReducer, on } from '@ngrx/store';
import * as AssemblyTakeoffAction from './assembly-takeoff.actions';
import { AssemblyContentItem } from '@hcworkspace/hcui/takeoff/assemblies/model';
import cloneDeep from 'lodash/cloneDeep';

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

function calculateLengthBasedTotalQuantity(
  quantity: number,
  assemblyLength: number,
  assemblyItemFrequency: number
): number {
  return (quantity * (assemblyLength ? assemblyLength : 0)) / assemblyItemFrequency;
}

function calculateCountBasedTotalQuantity(quantity: number, count: number): number {
  return quantity * (count ? count : 0);
}

function recalculateAssemblyType(items: AssemblyContentItem[]) {
  const countEnabled = items.some((item) => item.measureType === ItemMeasureType.Count || item.measureType as string === "Count");
  const lengthEnabled = items.some((item) => item.measureType === ItemMeasureType.Length || item.measureType as string === "Length");

  if (countEnabled && lengthEnabled) {
    return AssemblyType.LengthAndCount;
  }

  if (countEnabled) {
    return AssemblyType.Count;
  }
  
  return AssemblyType.Length;
}

export const assemblyTakeoffReducer = createReducer(
  initialState,
  on(AssemblyTakeoffAction.contentSelected, (state, action) => ({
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
        priceQuantity: item.priceQuantity ?? 1,
        laborQuantity: item.laborQuantity ?? 1,
      };
    }),
  })),
  on(AssemblyTakeoffAction.assemblyCountChanged, (state, action) => ({
    ...state,
    assemblyCount: action.count,
    assemblyItems: state.assemblyItems.map((item) => {
      if (!Number.isNaN(action.count) && item.measureType === ItemMeasureType.Count)
        return { ...item, totalQuantity: item.quantity * action.count };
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
        item.totalQuantity = calculateCountBasedTotalQuantity(action.count, state.assemblyCount);
      } else if (item.measureType == ItemMeasureType.Length) {
        item.totalQuantity = calculateLengthBasedTotalQuantity(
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
        item.totalQuantity = calculateLengthBasedTotalQuantity(item.quantity, state.assemblyLength, action.frequency);
      }
    }

    return {
      ...state,
      assemblyItems: items,
    };
  }),
  on(AssemblyTakeoffAction.assemblyItemMeasureTypeChanged, (state, action) => {
    const items = cloneDeep(state.assemblyItems);
    const item = items.find((item) => item.itemId === action.itemId);

    if (!!item) {
      let totalQuantity = 0;
      if (action.measureType === ItemMeasureType.Count) {
        totalQuantity = calculateCountBasedTotalQuantity(item.quantity, state.assemblyCount);
      } else if (action.measureType === ItemMeasureType.Length) {
        totalQuantity = calculateLengthBasedTotalQuantity(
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
      assemblyItems: items,
      assemblyType: recalculateAssemblyType(items)
    };
  }),
  on(AssemblyTakeoffAction.assemblyTypeChanged, (state, action) => {
    return {
      ...state,
      assemblyType: action.assemblyType,
    };
  }),
  on(AssemblyTakeoffAction.addAssemblyComponentItem, (state, action) => {
    const items = cloneDeep(state.assemblyItems);
    const assemblyItem = cloneDeep(action.updates.assemblyItem);

    // Since library items, custom items and favorite items vary from AssemblyContentItem,
    // each in their own ways, here we make them adhere to standards so they can be added to the estimate later.
    // Other stuff may be in assemblyItem, such as size, itemType, manufacturerName, materialName, etc., which we want to keep.

    if (!assemblyItem.itemId) {
      if (typeof assemblyItem.id === "string")
        assemblyItem.itemId = assemblyItem.id;
      else if (typeof assemblyItem.id === "object" && assemblyItem.id.length)
        assemblyItem.itemId = assemblyItem.id[0];
    }

    assemblyItem.assemblyItemFrequency = 1;
    
    if (!assemblyItem.itemDescription && assemblyItem.description)
      assemblyItem.itemDescription = assemblyItem.description;

    if (typeof assemblyItem.laborHours === 'string')
      assemblyItem.laborHours = parseFloat(assemblyItem.laborHours);

    if (typeof assemblyItem.laborQuantity === 'string')
      assemblyItem.laborQuantity = parseFloat(assemblyItem.laborQuantity);

    if (typeof assemblyItem.unitPrice === 'string')
      assemblyItem.unitPrice = parseFloat(assemblyItem.unitPrice);

    if (typeof assemblyItem.quantity === 'string')
      assemblyItem.quantity = parseFloat(assemblyItem.quantity);

    if (typeof assemblyItem.priceQuantity === 'string')
      assemblyItem.priceQuantity = parseFloat(assemblyItem.priceQuantity);

    if (typeof assemblyItem.totalQuantity === 'string')
      assemblyItem.totalQuantity = parseFloat(assemblyItem.totalQuantity);

    assemblyItem.catalog = assemblyItem.catalog ? assemblyItem.catalog : "";
    assemblyItem.catalogNumber = assemblyItem.catalogNumber ? assemblyItem.catalogNumber : "";
    assemblyItem.laborHours = assemblyItem.laborHours ? assemblyItem.laborHours : 0;
    assemblyItem.laborQuantity = assemblyItem.laborQuantity ? assemblyItem.laborQuantity : 1;
    assemblyItem.unitPrice = assemblyItem.unitPrice ? assemblyItem.unitPrice : 0;
    assemblyItem.quantity = assemblyItem.quantity ? assemblyItem.quantity : 1;
    assemblyItem.priceQuantity = assemblyItem.priceQuantity ? assemblyItem.priceQuantity : 1;
    assemblyItem.totalQuantity = assemblyItem.totalQuantity ? assemblyItem.totalQuantity : 0;

    assemblyItem.measureType = assemblyItem.measureType === "Count" || assemblyItem.measureType === "count" ? "count" : "length";

    items.unshift(assemblyItem);

    return {
      ...state,
      assemblyItems: items,
      assemblyType: action.updates.assemblyType,
    };
  }),
  on(AssemblyTakeoffAction.assemblyItemDeleted, (state, action) => {
    const assemblyItems = state.assemblyItems.filter((assemblyItem) => assemblyItem.itemId !== action.itemId);

    return {
      ...state,
      assemblyItems: [...assemblyItems],
      assemblyType: recalculateAssemblyType(assemblyItems)
    }
  })
);
