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
export const deviceCombinationEntity = createSelector(selectProtectivedeviceState, (state: ProtectivedeviceState) => state.deviceCombinationEntity);
export const deviceCombination = createSelector(selectProtectivedeviceState, (state: ProtectivedeviceState) => state.deviceCombinationEntity?.currentState);
export const getBulkCombinationOptionsResponse = createSelector(selectProtectivedeviceState, (state: ProtectivedeviceState) => state.getBulkCombinationOptionsResponse);

export const selectIsApplying = createSelector(
  selectProtectivedeviceState, 
  (state: ProtectivedeviceState) => state.isApplying
);

export const selectError = createSelector(
  selectProtectivedeviceState,
  (state: ProtectivedeviceState) => state.error
);

export const selectIsLoaded = createSelector(
  selectProtectivedeviceState,
  (state: ProtectivedeviceState) => state.loaded
);


export const isInputEnabled = createSelector(
    selectIsLoaded,
    selectError,
    (isLoaded, error) => isLoaded && (error === null)
);

export const selectIsApplyEnabled = createSelector(
  isInputEnabled,
  selectIsApplying,
  (isInputEnabled, isApplying) => isInputEnabled && !isApplying
);
