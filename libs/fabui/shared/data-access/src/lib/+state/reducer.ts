import { KeyValue } from '@angular/common';
import { createReducer, on } from '@ngrx/store';
import * as DataAccessActions from './actions';

export const FABUI_FEATURE_KEY = 'fabuiDataAccess';

export interface DataAccessState {
  locationRegionPicklist: KeyValue<string, string>[];
  projectTypePicklist: KeyValue<string, string>[];
  projectSortPicklist: KeyValue<string, string>[];
  buildingTypePicklist: KeyValue<string, string>[];
  materialOptionPicklist: KeyValue<string, string>[];
  materialTypePicklist: KeyValue<string, string>[];
  countryPicklist: KeyValue<string, string>[];
  contractTypePicklist: KeyValue<string, string>[];
  prioirityPicklist: KeyValue<string, string>[];

  loading: boolean;
  error: any;
}

export const initialState: DataAccessState = {
  locationRegionPicklist: [],
  projectTypePicklist: [],
  projectSortPicklist: [],
  buildingTypePicklist: [],
  materialOptionPicklist: [],
  materialTypePicklist: [],
  countryPicklist: [],
  contractTypePicklist: [],
  prioirityPicklist: [],
  loading: false,
  error: null,
};

export const dataAccessReducer = createReducer(
  initialState,

  // Picklists
  on(DataAccessActions.getPicklists, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(DataAccessActions.getPicklistsSuccess, (state, { lists }) => ({
    ...state,
    locationRegionPicklist: lists.find((l) => l.listName === 'locationRegion')?.list || [],
    projectTypePicklist: lists.find((l) => l.listName === 'projectType')?.list || [],
    projectSortPicklist: lists.find((l) => l.listName === 'projectSortOption')?.list || [],
    buildingTypePicklist: lists.find((l) => l.listName === 'buildingType')?.list || [],
    materialOptionPicklist: lists.find((l) => l.listName === 'materialOption')?.list || [],
    materialTypePicklist: lists.find((l) => l.listName === 'materialType')?.list || [],
    countryPicklist: lists.find((l) => l.listName === 'country')?.list || [],
    contractTypePicklist: lists.find((l) => l.listName === 'contractType')?.list || [],
    prioirityPicklist: lists.find((l) => l.listName === 'priority')?.list || [],
    loading: false,
    error: null,
  })),
  on(DataAccessActions.getPicklistsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  }))
);
