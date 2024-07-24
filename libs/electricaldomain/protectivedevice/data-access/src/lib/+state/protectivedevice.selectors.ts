import { createFeatureSelector, createSelector } from '@ngrx/store';
import {
  PROTECTIVEDEVICE_FEATURE_KEY,
  ProtectivedeviceState,
} from './protectivedevice.reducer';

// Lookup the 'Protectivedevice' feature state managed by NgRx
export const selectProtectivedeviceState = createFeatureSelector<ProtectivedeviceState>(PROTECTIVEDEVICE_FEATURE_KEY);

export const loaded = createSelector(selectProtectivedeviceState, (state: ProtectivedeviceState) => state.loaded);
export const getFilteredResponse = createSelector(selectProtectivedeviceState, (state: ProtectivedeviceState) => state.getFilteredResponse);
export const getCurrentlySelectedDeviceResponse = createSelector(selectProtectivedeviceState, (state: ProtectivedeviceState) => state.currentlySelectedDeviceData);
export const ocpd = createSelector(selectProtectivedeviceState, (state: ProtectivedeviceState) => state.ocpd);
export const rcd = createSelector(selectProtectivedeviceState, (state: ProtectivedeviceState) => state.rcd);
export const afdd = createSelector(selectProtectivedeviceState, (state: ProtectivedeviceState) => state.afdd);
