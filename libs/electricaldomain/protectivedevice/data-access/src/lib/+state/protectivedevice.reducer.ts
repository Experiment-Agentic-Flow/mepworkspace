import { Action, createReducer, on } from '@ngrx/store';
import * as ProtectivedeviceActions from './protectivedevice.actions';
import { DeviceData, GetCombinationResponse, GetFilteredResponse } from './protectivedevice.models';

export const PROTECTIVEDEVICE_FEATURE_KEY = 'protectivedevice';

export interface ProtectivedeviceState {
  selectedId?: string | number; // which Protectivedevice record has been selected
  loaded: boolean; // has the Protectivedevice list been loaded
  error?: string | null; // last known error (if any)
  getFilteredResponse?: GetFilteredResponse;
  getCombinationResponse?: GetCombinationResponse;
  getDeviceResponse?: DeviceData;
}

export interface ProtectivedevicePartialState {
  readonly [PROTECTIVEDEVICE_FEATURE_KEY]: ProtectivedeviceState;
}

export const initialProtectivedeviceState: ProtectivedeviceState = {
  // set initial required properties
  loaded: false,
};

const reducer = createReducer(
  initialProtectivedeviceState,

  on(ProtectivedeviceActions.getFiltered, (state) => ({ ...state, loaded: false, error: null })),
  on(ProtectivedeviceActions.getFilteredSuccess, (state, { getFilteredResponse }) => ({
    ...state,
    loaded: true,
    getFilteredResponse: getFilteredResponse
  })),
  on(ProtectivedeviceActions.getFilteredFailure, (state, { error }) => ({ ...state, error, loaded: true })),

  on(ProtectivedeviceActions.getCombination, (state) => ({ ...state, loaded: false, error: null })),
  on(ProtectivedeviceActions.getCombinationSuccess, (state, { getCombinationResponse }) => ({
    ...state,
    loaded: true,
    getCombinationResponse: getCombinationResponse
  })),
  on(ProtectivedeviceActions.getCombinationFailure, (state, { error }) => ({ ...state, error, loaded: true })),

  on(ProtectivedeviceActions.getDevice, (state) => ({ ...state, loaded: false, error: null })),
  on(ProtectivedeviceActions.getDeviceSuccess, (state, { getDeviceResponse }) => ({
    ...state,
    loaded: true,
    getDeviceResponse: getDeviceResponse
  })),
  on(ProtectivedeviceActions.getDeviceFailure, (state, { error }) => ({ ...state, error, loaded: true })),
);

export function protectivedeviceReducer(state: ProtectivedeviceState | undefined, action: Action) {
  return reducer(state, action);
}
