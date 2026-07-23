import { Action, createReducer, on } from '@ngrx/store';
import {
  CircuitProtectionDeviceType,
  DeviceCombinationEntity,
  DeviceCombinationEntityByLocationId,
} from '../../../../../common/data-access/src/lib/common.models';
import * as ProtectivedeviceActions from './protectivedevice.actions';
import { DeviceData, GetFilteredResponse } from './protectivedevice.models';

export const PROTECTIVEDEVICE_FEATURE_KEY = 'protectivedevice';

export interface ProtectivedeviceState {
  loaded: boolean;
  error?: string | null;
  isApplying: boolean;
  applySuccess?: boolean;
  applyErrors?: Array<string>;

  deviceCombinationEntity?: DeviceCombinationEntity;

  getFilteredResponse?: GetFilteredResponse;
  getDeviceResponse?: DeviceData;
  currentlySelectedDeviceData?: DeviceData;
  getBulkCombinationOptionsResponse?: DeviceCombinationEntityByLocationId;
}

export interface ProtectivedevicePartialState {
  readonly [PROTECTIVEDEVICE_FEATURE_KEY]: ProtectivedeviceState;
}

export const initialProtectivedeviceState: ProtectivedeviceState = {
  // set initial required properties
  loaded: false,
  error: null,
  isApplying: false,
};

const reducer = createReducer(
  initialProtectivedeviceState,

  on(ProtectivedeviceActions.getFiltered, (state) => ({ ...state, loaded: false, error: null })),
  on(ProtectivedeviceActions.getFilteredSuccess, (state, { getFilteredResponse }) => ({
    ...state,
    loaded: true,
    getFilteredResponse: getFilteredResponse,
  })),
  on(ProtectivedeviceActions.getFilteredFailure, (state, { error }) => ({ ...state, error, loaded: true })),
  on(ProtectivedeviceActions.getCombinationOptions, (state) => ({
    ...state,
    loaded: false,
    error: null,
    deviceCombinationEntity: undefined,
  })),
  on(ProtectivedeviceActions.getCombinationOptionsSuccess, (state, { deviceCombinationEntity }) => ({
    ...state,
    loaded: true,
    deviceCombinationEntity: deviceCombinationEntity,
  })),
  on(ProtectivedeviceActions.getCombinationOptionsFailure, (state, { error }) => ({ ...state, error, loaded: true })),

  on(ProtectivedeviceActions.updateCombinationOptions, (state) => ({ ...state, loaded: false, error: null })),
  on(ProtectivedeviceActions.updateCombinationOptionsSuccess, (state, { deviceCombinationEntity }) => ({
    ...state,
    loaded: true,
    deviceCombinationEntity: deviceCombinationEntity,
  })),
  on(ProtectivedeviceActions.updateCombinationOptionsFailure, (state, { error }) => ({
    ...state,
    error,
    loaded: true,
  })),

  on(ProtectivedeviceActions.changeDeviceUpdateCombinationOptions, (state, { currentState }) => ({
    ...state,
    loaded: false,
    error: null,
    deviceCombinationEntity: state.deviceCombinationEntity
      ? {
          ...state.deviceCombinationEntity,
          currentState: currentState,
        }
      : undefined,
  })),

  on(ProtectivedeviceActions.applyCombinationChanges, (state) => ({
    ...state,
    loaded: false,
    isApplying: true,
  })),
  on(ProtectivedeviceActions.applyCombinationChangesSuccess, (state, { applyResponse }) => ({
    ...state,
    loaded: true,
    error: null,
    isApplying: false,
    applySuccess: applyResponse.success,
    applyErrors: applyResponse.errors,
  })),
  on(ProtectivedeviceActions.applyCombinationChangesFailure, (state, { error }) => ({
    ...state,
    loaded: true,
    error: error,
    isApplying: false,
  })),

  on(ProtectivedeviceActions.getCurrentlySelectedDevice, (state) => ({ ...state, loaded: false, error: null })),
  on(ProtectivedeviceActions.getCurrentlySelectedDeviceSuccess, (state, { getDeviceResponse }) => ({
    ...state,
    loaded: true,
    currentlySelectedDeviceData: getDeviceResponse,
  })),
  on(ProtectivedeviceActions.getCurrentlySelectedDeviceFailure, (state, { error }) => ({
    ...state,
    error,
    loaded: true,
  })),

  on(ProtectivedeviceActions.getCombinationOptionsForConductor, (state) => ({ ...state, loaded: false, error: null })),
  on(ProtectivedeviceActions.getCombinationOptionsForConductorSuccess, (state, { deviceCombinationEntity }) => ({
    ...state,
    loaded: true,
    deviceCombinationEntity: deviceCombinationEntity,
  })),
  on(ProtectivedeviceActions.getCombinationOptionsForConductorFailure, (state, { error }) => ({
    ...state,
    error,
    loaded: true,
  })),

  on(ProtectivedeviceActions.getBulkCombinationOptions, (state) => ({ ...state, loaded: false, error: null })),
  on(ProtectivedeviceActions.getBulkCombinationOptionsSuccess, (state, { getBulkCombinationOptionsResponse }) => ({
    ...state,
    loaded: true,
    getBulkCombinationOptionsResponse: getBulkCombinationOptionsResponse,
  })),
  on(ProtectivedeviceActions.getBulkCombinationOptionsFailure, (state, { error }) => ({
    ...state,
    error,
    loaded: true,
  })),

  on(
    ProtectivedeviceActions.setIsExemptFromEarthFaultSelectivityChecks,
    (state, { isExemptFromEarthFaultSelectivityChecks, deviceType }) => {
      const currentState = state.deviceCombinationEntity?.currentState;
      if (!currentState) return state;

      // Map deviceType to property name
      const deviceMap: Record<CircuitProtectionDeviceType, keyof typeof currentState> = {
        [CircuitProtectionDeviceType.Ocpd]: 'ocpd',
        [CircuitProtectionDeviceType.AddOnRcd]: 'rcd',
        [CircuitProtectionDeviceType.AddOnAfdd]: 'afdd',
      };

      const deviceKey = deviceMap[deviceType];
      if (!deviceKey || !currentState[deviceKey]) return state;

      return {
        ...state,
        deviceCombinationEntity: {
          ...state.deviceCombinationEntity,
          currentState: {
            ...currentState,
            [deviceKey]: {
              ...currentState[deviceKey],
              isExemptFromEarthFaultSelectivityChecks,
            },
          },
        },
      };
    }
  )
);

export function protectivedeviceReducer(state: ProtectivedeviceState | undefined, action: Action) {
  return reducer(state, action);
}
