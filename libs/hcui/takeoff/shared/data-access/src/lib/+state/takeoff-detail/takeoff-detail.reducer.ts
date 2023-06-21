import { TakeoffDetail } from '@hcworkspace/hcui/takeoff/shared/model';
import { createReducer, on } from '@ngrx/store';
import * as SharedTakeoffAction from '../shared-takeoff.actions';

export interface TakeoffDetailState extends TakeoffDetail { }

export const initialDetailState: TakeoffDetailState = {
  catalog: undefined,
  description: undefined,
  itemId: undefined,
  manufacturer: undefined,
  catalogNumber: undefined,
  itemType: undefined
};

export const takeoffDetailReducer = createReducer<TakeoffDetailState>(
  initialDetailState,
  on(SharedTakeoffAction.takeoffContentLoading, (state, action) => ({
    ...initialDetailState,
    catalog: action.catalog,
    itemId: action.itemId,
  })),
  on(SharedTakeoffAction.takeoffDetailsLoaded, (state, action) => ({
    ...state,
    catalog: action.details.catalog,
    catalogNumber: action.details.catalogNumber,
    description: action.details.description,
    itemId: action.details.itemId,
    itemType: action.details.itemType,
    manufacturer: action.details.manufacturer,
  })),
  on(SharedTakeoffAction.updateTakeoffDescription, (state, action) => ({
    ...state,
    description: action.description,
  })),

  on(SharedTakeoffAction.updateTakeoffCatalogNumber, (state, action) => ({
    ...state,
    catalogNumber: action.catalogNumber,
  })),

  on(SharedTakeoffAction.updateTakeoffItemType, (state, action) => ({
    ...state,
    itemType: action.itemType,
  })),

  on(SharedTakeoffAction.updateTakeoffManufacturer, (state, action) => ({
    ...state,
    manufacturer: action.manufacturer,
  })),
);
