import { AssemblyType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { createReducer, on } from '@ngrx/store';
import * as AssemblyTakeoffAction from './assembly-takeoff.actions';
import { AssemblyContentItem } from '@hcworkspace/hcui/takeoff/assemblies/model';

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
    assemblyItems: action.details.assemblyItems.map((item) => { return {...item, totalQuantity: 0, priceQuantity: item.priceQuantity ?? 1, laborQuantity: item.laborQuantity ?? 1 } }),
  })),
  on(AssemblyTakeoffAction.assemblyCountChanged, (state, action) => ({
    ...state,
    assemblyCount: action.count,
    assemblyItems: state.assemblyItems.map((item) => {
      if(action.count && item.measureType === ItemMeasureType.Count) return {...item, totalQuantity: (item.quantity * action.count) };
      return { ...item, totalQuantity: item.totalQuantity ?? 0 };
    }),
  })),
  on(AssemblyTakeoffAction.assemblyLengthChanged, (state, action) => ({
    ...state,
    assemblyLength: action.length,
    assemblyItems: state.assemblyItems.map((item) => {
      if(action.length && item.measureType === ItemMeasureType.Length) return {...item, totalQuantity: (item.quantity * action.length) / item.assemblyItemFrequency };
      return { ...item, totalQuantity: item.totalQuantity ?? 0 };
    }),
  }))
);