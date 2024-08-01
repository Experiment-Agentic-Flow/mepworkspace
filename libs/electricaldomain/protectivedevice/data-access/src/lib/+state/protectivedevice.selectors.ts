import { createFeatureSelector, createSelector } from '@ngrx/store';
import {
  PROTECTIVEDEVICE_FEATURE_KEY,
  ProtectivedeviceState,
} from './protectivedevice.reducer';

// Lookup the 'Protectivedevice' feature state managed by NgRx
export const selectProtectivedeviceState = createFeatureSelector<ProtectivedeviceState>(PROTECTIVEDEVICE_FEATURE_KEY);

export const loaded = createSelector(selectProtectivedeviceState, (state: ProtectivedeviceState) => state.loaded);
export const projectId = createSelector(selectProtectivedeviceState, (state: ProtectivedeviceState) => state.projectId);
export const ownerId = createSelector(selectProtectivedeviceState, (state: ProtectivedeviceState) => state.ownerId);
export const locationId = createSelector(selectProtectivedeviceState, (state: ProtectivedeviceState) => state.locationId);

export const getFilteredResponse = createSelector(selectProtectivedeviceState, (state: ProtectivedeviceState) => state.getFilteredResponse);
export const getCurrentlySelectedDeviceResponse = createSelector(selectProtectivedeviceState, (state: ProtectivedeviceState) => state.currentlySelectedDeviceData);
export const deviceCombinationEntity = createSelector(selectProtectivedeviceState, (state: ProtectivedeviceState) => state.deviceCombinationEntity);
export const deviceCombination = createSelector(selectProtectivedeviceState, (state: ProtectivedeviceState) => state.deviceCombinationEntity?.currentState);