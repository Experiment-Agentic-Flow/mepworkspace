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
      if (action.count && item.measureType === ItemMeasureType.Count)
        return { ...item, totalQuantity: item.quantity * action.count };
      return { ...item, totalQuantity: item.totalQuantity ?? 0 };
    }),
  })),
  on(AssemblyTakeoffAction.assemblyLengthChanged, (state, action) => ({
    ...state,
    assemblyLength: action.length,
    assemblyItems: state.assemblyItems.map((item) => {
      if (action.length && item.measureType === ItemMeasureType.Length)
        return { ...item, totalQuantity: (item.quantity * action.length) / item.assemblyItemFrequency };
      return { ...item, totalQuantity: item.totalQuantity ?? 0 };
    }),
  })),
  on(AssemblyTakeoffAction.assemblyItemHowManyChanged, (state, action) => {
    const items = cloneDeep(state.assemblyItems);
    const item = items.find((item) => item.itemId === action.itemId);
    let totalQuantity = 0;

    if (!!item && item.measureType == ItemMeasureType.Count) {
      item.quantity = action.count;
      item.totalQuantity = (state.assemblyCount ? state.assemblyCount : 0) * action.count;
      item.quantityManuallyChanged = true;
    } else if (!!item && item.measureType == ItemMeasureType.Length) {
      if (item.assemblyItemFrequency > 0) {
        totalQuantity = (action.count * (state.assemblyLength ? state.assemblyLength : 0)) / item.assemblyItemFrequency;
      }
      item.quantity = action.count;
      item.totalQuantity = totalQuantity;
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

    if (!!item && item.measureType == ItemMeasureType.Length) {
      let totalQuantity = 0;
      if (action.frequency > 0) {
        totalQuantity = (item.quantity * (state.assemblyLength ? state.assemblyLength: 0)) / action.frequency;
      }

      item.assemblyItemFrequency = action.frequency;
      item.totalQuantity = totalQuantity;
      item.assemblyItemFrequencyManuallyChanged = true;
    } else if (!!item && item.measureType == ItemMeasureType.Count) {
      item.assemblyItemFrequency = action.frequency;      
      item.assemblyItemFrequencyManuallyChanged = true;
    }

    return {
      ...state,
      assemblyItems: items,
    };
  }),
  on(AssemblyTakeoffAction.assemblyItemMeasureTypeChanged, (state, action) => {
    const items = cloneDeep(state.assemblyItems);
    const item = items.find((item) => item.itemId === action.itemId);

    if (!!item && item.itemId == action.itemId) {
      let totalQuantity = 0;
      if (action.measureType === ItemMeasureType.Count) {
        totalQuantity = state.assemblyCount * item.quantity;
      } else if (action.measureType === ItemMeasureType.Length && item.assemblyItemFrequency > 0) {
        totalQuantity = (item.quantity * state.assemblyLength) / item.assemblyItemFrequency;
      }

      item.measureType = action.measureType;
      item.totalQuantity = totalQuantity;
    }

    return {
      ...state,
      assemblyItems: items,
    };
  })
);
