import { createReducer, on } from '@ngrx/store';
import * as CustomPropertiesActions from './custom-properties.actions';
import { PsetDefinition } from '@hcworkspace/livecount/quantity-takeoff/model';

export interface CustomPropertiesState {
  customProperties: PsetDefinition[];
  isStorageCreated: boolean;
}

export const initialCustomPropertiesState: CustomPropertiesState = {
  customProperties: [],
  isStorageCreated: false,
};

export const customPropertiesReducer = createReducer<CustomPropertiesState>(
  initialCustomPropertiesState,
  on(CustomPropertiesActions.loadCustomPropertiesSuccess, (state, { customProperties, isStorageCreated }) => ({
    ...state,
    customProperties,
    isStorageCreated,
  })),
  on(CustomPropertiesActions.loadCustomPropertiesFailure, (state) => ({
    ...state,
    customProperties: [],
    isStorageCreated: false,
  })),
  on(CustomPropertiesActions.saveCustomPropertiesSuccess, (state, { customProperties }) => ({
    ...state,
    customProperties,
    isStorageCreated: true,
  }))
);
