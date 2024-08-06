import { Action, createReducer, on } from '@ngrx/store';
import { CircuitProtectionDeviceType, DeviceCombinationEntity, ProtectiveDevice } from '../../../../../common/data-access/src/lib/common.models';
import * as ProtectivedeviceActions from './protectivedevice.actions';
import { DeviceData, GetFilteredResponse } from './protectivedevice.models';

export const PROTECTIVEDEVICE_FEATURE_KEY = 'protectivedevice';

export interface ProtectivedeviceState {
  selectedId?: string | number; // which Protectivedevice record has been selected
  loaded: boolean; // has the Protectivedevice list been loaded
  error?: string | null; // last known error (if any)
  getFilteredResponse?: GetFilteredResponse;
  getDeviceResponse?: DeviceData;
  currentlySelectedDeviceData?: DeviceData;
  deviceCombinationEntity?: DeviceCombinationEntity;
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

  on(ProtectivedeviceActions.getDevice, (state) => ({ ...state, loaded: false, error: null })),
  on(ProtectivedeviceActions.getDeviceSuccess, (state, { getDeviceResponse, deviceType, isAutoRating, rating }) => {
    let pdkey = {
      manufacturer: getDeviceResponse.id?.manufacturer ?? "",
      family: getDeviceResponse.id?.family ?? "",
      type: getDeviceResponse.id?.type ?? "",
      protection: getDeviceResponse.id?.protection ?? "",
    };

    let updatedRating = rating;
    if (!isAutoRating && getDeviceResponse.ratings !== null && getDeviceResponse.ratings.length > 0 &&
      !getDeviceResponse.ratings.includes(rating)) {
      updatedRating = getDeviceResponse.ratings[0];
    }

    switch (deviceType) {
      case CircuitProtectionDeviceType.Ocpd:
        let updatedOcpd = {
          ...state.deviceCombinationEntity?.currentState?.ocpd,
          protectiveDeviceType: {
            ...state.deviceCombinationEntity?.currentState?.ocpd?.protectiveDeviceType,
            pdKey: pdkey,
          },
          isAutoRating: isAutoRating,
          rating: updatedRating,
          manufacturer: getDeviceResponse.manufacturer,
          family: getDeviceResponse.family,
          type: getDeviceResponse.type,
          protection: getDeviceResponse.protection,
        } as ProtectiveDevice;

        return {
          ...state,
          loaded: true,
          deviceCombinationEntity: {
            ...state.deviceCombinationEntity,
            currentState: {
              ...state.deviceCombinationEntity?.currentState,
              ocpd: updatedOcpd
            },
            options: {
              ...state.deviceCombinationEntity?.options,
              ocpd: {
                ...state.deviceCombinationEntity?.options?.ocpd,
                hasRcd: getDeviceResponse.hasRcd ?? false,
                hasAfdd: getDeviceResponse.hasAfdd ?? false
              }
            }
          }
        };
      case CircuitProtectionDeviceType.AddOnRcd:
        let updatedRcd = {
          ...state.deviceCombinationEntity?.currentState?.rcd,
          protectiveDeviceType: {
            ...state.deviceCombinationEntity?.currentState?.rcd?.protectiveDeviceType,
            pdKey: pdkey,
          },
          isAutoRating: isAutoRating,
          rating: updatedRating,
          manufacturer: getDeviceResponse.manufacturer,
          family: getDeviceResponse.family,
          type: getDeviceResponse.type,
          protection: getDeviceResponse.protection,
        } as ProtectiveDevice;

        return {
          ...state,
          loaded: true,
          deviceCombinationEntity: {
            ...state.deviceCombinationEntity,
            currentState: {
              ...state.deviceCombinationEntity?.currentState,
              rcd: updatedRcd
            }
          }
        };
      case CircuitProtectionDeviceType.AddOnAfdd:
        let updatedAfdd = {
          ...state.deviceCombinationEntity?.currentState?.afdd,
          protectiveDeviceType: {
            ...state.deviceCombinationEntity?.currentState?.afdd?.protectiveDeviceType,
            pdKey: pdkey,
          },
          isAutoRating: isAutoRating,
          rating: updatedRating,
          manufacturer: getDeviceResponse.manufacturer,
          family: getDeviceResponse.family,
          type: getDeviceResponse.type,
          protection: getDeviceResponse.protection,
        } as ProtectiveDevice;

        return {
          ...state,
          loaded: true,
          deviceCombinationEntity: {
            ...state.deviceCombinationEntity,
            currentState: {
              ...state.deviceCombinationEntity?.currentState,
              afdd: updatedAfdd
            }
          }
        };
      default:
        return {
          ...state,
          loaded: true
        };
    }
  }),
  on(ProtectivedeviceActions.getDeviceFailure, (state, { error }) => ({ ...state, error, loaded: true })),

  on(ProtectivedeviceActions.getCurrentlySelectedDevice, (state) => ({ ...state, loaded: false, error: null })),
  on(ProtectivedeviceActions.getCurrentlySelectedDeviceSuccess, (state, { getDeviceResponse }) => ({
    ...state,
    loaded: true,
    currentlySelectedDeviceData: getDeviceResponse
  })),
  on(ProtectivedeviceActions.getCurrentlySelectedDeviceFailure, (state, { error }) => ({ ...state, error, loaded: true }))

);

export function protectivedeviceReducer(state: ProtectivedeviceState | undefined, action: Action) {
  return reducer(state, action);
}
