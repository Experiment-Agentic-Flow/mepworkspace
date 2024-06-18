import { createFeatureSelector, createSelector } from '@ngrx/store';
import {
  PROTECTIVEDEVICE_FEATURE_KEY,
  ProtectivedeviceState,
} from './protectivedevice.reducer';

// Lookup the 'Protectivedevice' feature state managed by NgRx
export const selectProtectivedeviceState = createFeatureSelector<ProtectivedeviceState>(PROTECTIVEDEVICE_FEATURE_KEY);

export const loaded = createSelector(selectProtectivedeviceState, (state: ProtectivedeviceState) => state.loaded);
export const getFilteredResponse = createSelector(selectProtectivedeviceState, (state: ProtectivedeviceState) => state.getFilteredResponse);
export const getCombinationResponse = createSelector(selectProtectivedeviceState, (state: ProtectivedeviceState) => state.getCombinationResponse);
export const getDeviceResponse = createSelector(selectProtectivedeviceState, (state: ProtectivedeviceState) => state.getDeviceResponse);
