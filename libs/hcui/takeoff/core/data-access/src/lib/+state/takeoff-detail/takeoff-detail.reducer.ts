import { TakeoffDetail } from '@hcworkspace/hcui/takeoff/core/model';
import { createReducer, on } from '@ngrx/store';
import * as CoreTakeoffAction from '../core-takeoff.actions';
import { Guid } from 'guid-typescript';

export interface TakeoffDetailState extends TakeoffDetail {}

export const initialDetailState: TakeoffDetailState = {
  catalog: undefined,
  description: undefined,
  itemId: undefined,
  manufacturer: undefined,
  catalogNumber: undefined,
  itemType: undefined,
  installationType: undefined,
  isAssembly: undefined
};

export const takeoffDetailReducer = createReducer<TakeoffDetailState>(
  initialDetailState,
  on(CoreTakeoffAction.contentLoading, (state, action) => ({
    ...initialDetailState,
    catalog: action.catalog,
    itemId: action.itemId,
  })),
  on(CoreTakeoffAction.detailsLoaded, (state, action) => ({
    ...state,
    catalog: action.details.catalog,
    catalogNumber: action.details.catalogNumber,
    description: action.details.description,
    itemId: action.details.itemId,
    itemType: action.details.itemType,
    installationType: action.details.installationType,
    manufacturer: action.details.manufacturer,
    isAssembly: action.details.isAssembly
  })),
  on(CoreTakeoffAction.descriptionUpdated, (state, action) => ({
    ...state,
    description: action.description,
  })),
  on(CoreTakeoffAction.catalogNumberUpdated, (state, action) => ({
    ...state,
    catalogNumber: action.catalogNumber,
  })),
  on(CoreTakeoffAction.itemTypeUpdated, (state, action) => ({
    ...state,
    itemType: action.itemType,
  })),
  on(CoreTakeoffAction.manufacturerUpdated, (state, action) => ({
    ...state,
    manufacturer: action.manufacturer,
  })),
  on(CoreTakeoffAction.generateNewItemId, (state, action) => ({
    ...state,
    itemId: Guid.create().toString(),
  }))
);
