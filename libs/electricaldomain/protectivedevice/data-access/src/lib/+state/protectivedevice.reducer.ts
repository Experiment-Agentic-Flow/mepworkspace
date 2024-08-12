import { Action, createReducer, on } from '@ngrx/store';
import { ConnectionOptions, DeviceCombinationEntity } from '../../../../../common/data-access/src/lib/common.models';
import * as ProtectivedeviceActions from './protectivedevice.actions';
import { DeviceData, GetFilteredResponse } from './protectivedevice.models';

export const PROTECTIVEDEVICE_FEATURE_KEY = 'protectivedevice';

export interface ProtectivedeviceState {
  loaded: boolean;
  error?: string | null;
  getFilteredResponse?: GetFilteredResponse;
  getDeviceResponse?: DeviceData;
  currentlySelectedDeviceData?: DeviceData;
  deviceCombinationEntity?: DeviceCombinationEntity;
  connectionOptions?: ConnectionOptions;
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

  on(ProtectivedeviceActions.getCombinationOptions, (state) => ({ ...state, loaded: false, error: null })),
  on(ProtectivedeviceActions.getCombinationOptionsSuccess, (state, { deviceCombinationEntity }) => ({
    ...state,
    loaded: true,
    deviceCombinationEntity: deviceCombinationEntity
  })),
  on(ProtectivedeviceActions.getCombinationOptionsFailure, (state, { error }) => ({ ...state, error, loaded: true })),

  on(ProtectivedeviceActions.updateCombinationOptions, (state) => ({ ...state, loaded: false, error: null })),
  on(ProtectivedeviceActions.updateCombinationOptionsSuccess, (state, { deviceCombinationEntity }) => ({
    ...state,
    loaded: true,
    deviceCombinationEntity: deviceCombinationEntity
  })),
  on(ProtectivedeviceActions.updateCombinationOptionsFailure, (state, { error }) => ({ ...state, error, loaded: true })),

  on(ProtectivedeviceActions.getCurrentlySelectedDevice, (state) => ({ ...state, loaded: false, error: null })),
  on(ProtectivedeviceActions.getCurrentlySelectedDeviceSuccess, (state, { getDeviceResponse }) => ({
    ...state,
    loaded: true,
    currentlySelectedDeviceData: getDeviceResponse
  })),
  on(ProtectivedeviceActions.getCurrentlySelectedDeviceFailure, (state, { error }) => ({ ...state, error, loaded: true })),

  on(ProtectivedeviceActions.getConnectionOptions, (state) => ({ ...state, loaded: false, error: null })),
  on(ProtectivedeviceActions.getConnectionOptionsSuccess, (state, { connectionOptions }) => ({
    ...state,
    loaded: true,
    connectionOptions: connectionOptions
  })),  
  on(ProtectivedeviceActions.getConnectionOptionsFailure, (state, { error }) => ({ ...state, error, loaded: true }))

);

export function protectivedeviceReducer(state: ProtectivedeviceState | undefined, action: Action) {
  return reducer(state, action);
}
