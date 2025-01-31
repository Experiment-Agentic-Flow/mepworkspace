import { createFeatureSelector, createSelector } from '@ngrx/store';
import { LOAD_FEATURE_KEY, LoadState, loadAdapter } from './load.reducer';
import { Dictionary, NumberWithOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

// Lookup the 'Load' feature state managed by NgRx
export const getLoadState = createFeatureSelector<LoadState>(LOAD_FEATURE_KEY);

export const fetchedProjectId = createSelector(getLoadState, (state: LoadState) => state.projectId);
export const fetchedLoadId = createSelector(getLoadState, (state: LoadState) => state.loadId);
export const isLoaded = createSelector(getLoadState, (state: LoadState) => state.loaded);
export const fetchedLoad = createSelector(getLoadState, (state: LoadState) => state.loadEntity?.currentState);
export const fetchedRegulation = createSelector(getLoadState, (state: LoadState) => state.loadEntity?.options?.regulation);
export const fetchedLoadTypeOptions = createSelector(getLoadState, (state: LoadState) => state.loadEntity?.options?.loadType);
export const fetchedLoadingSettingsOptions = createSelector(getLoadState, (state: LoadState) => state.loadEntity?.options?.loading);
export const is30mARcdRequired = createSelector(getLoadState, (state: LoadState) => state.calculatedValues?.is30mARcdRequired);
export const isAfddRequired = createSelector(getLoadState, (state: LoadState) => state.calculatedValues?.isAfddRequired);
export const earthFaultDisconnectionTimeOptions = createSelector(getLoadState, (state: LoadState) => state.loadEntity?.options?.disconnection);
export const diversityOptions  = createSelector(getLoadState, (state: LoadState) => state.loadEntity?.options?.diversity);
export const cableSizingOptions  = createSelector(getLoadState, (state: LoadState) => state.loadEntity?.options?.cableSizing);
export const voltageDropOptions  = createSelector(getLoadState, (state: LoadState) => state.loadEntity?.options?.voltageDrop);
export const voltageDrop  = createSelector(getLoadState, (state: LoadState) => state.loadEntity?.currentState?.voltageDrop);
export const truePowerOptions = createSelector(getLoadState, (state: LoadState) => state.loadEntity?.options?.truePowerOptions);
export const supplySecondaryV1Actual = createSelector(getLoadState, (state: LoadState) => state.loadEntity?.options?.voltageDrop?.supplySecondaryV1Actual);
export const voltageDropLimitPercentage = createSelector(getLoadState, (state: LoadState) => state.loadEntity?.currentState?.voltageDrop?.limitPercentage);
export const connectionType = createSelector(getLoadState, (state: LoadState) => state.loadEntity?.currentState?.connectionType);
export const connectionTypeOpts = createSelector(getLoadState, (state: LoadState) => state.loadEntity?.options?.connectionType);

export const selectIsApplying = createSelector(
    getLoadState,
    (state: LoadState) => state.isApplying
);

export const selectError = createSelector(
    getLoadState,
    (state: LoadState) => state.error ?? null
);

export const selectValidationErrors = createSelector(
    getLoadState,
    (state: LoadState) => state.validationErrors
);
export const selectHasValidationErrors = createSelector(
    selectValidationErrors,
    (validationErrors: Dictionary<string, Dictionary<string, boolean>>) => {
        return !Object.values(validationErrors).every(subDictionary => Object.keys(subDictionary).length === 0);
    }
);

export const selectDetailsValidationErrors = createSelector(
    selectValidationErrors,
    (validationErrors: Dictionary<string, Dictionary<string, boolean>>) => validationErrors['Details'] ?? {}
);
export const selectHasDetailsValidationErrors = createSelector(
    selectDetailsValidationErrors,
    (validationErrors: Dictionary<string, boolean>) => Object.keys(validationErrors).length !== 0
);

export const selectConnectionValidationErrors = createSelector(
    selectValidationErrors,
    (validationErrors: Dictionary<string, Dictionary<string, boolean>>) => validationErrors['Connection'] ?? {}
);
export const selectHasConnectionValidationErrors = createSelector(
    selectConnectionValidationErrors,
    (validationErrors: Dictionary<string, boolean>) => Object.keys(validationErrors).length !== 0
);

export const selectVoltageDropValidationErrors = createSelector(
    selectValidationErrors,
    (validationErrors: Dictionary<string, Dictionary<string, boolean>>) => validationErrors['VoltageDrop'] ?? {}
);
export const selectHasVoltageDropValidationErrors = createSelector(
    selectVoltageDropValidationErrors,
    (validationErrors: Dictionary<string, boolean>) => Object.keys(validationErrors).length !== 0
);

export const selectLegacyValidationErrors = createSelector(
    selectValidationErrors,
    (validationErrors: Dictionary<string, Dictionary<string, boolean>>) => validationErrors['Legacy'] ?? {}
);
export const selectHasLegacyValidationErrors = createSelector(
    selectLegacyValidationErrors,
    (validationErrors: Dictionary<string, boolean>) => Object.keys(validationErrors).length !== 0
);

export const isApplyEnabled = createSelector(
    isLoaded,
    selectIsApplying,
    selectError,
    selectHasValidationErrors,
    (isLoaded, isApplying, error, hasValidationErrors) =>
        isLoaded && !isApplying && (error === null) && !hasValidationErrors
);

export const selectXxWithOptions = createSelector(
    getLoadState,
    (state: LoadState) => {
        return {
            value: state.loadEntity?.currentState?.diversity?.diversityFactor ?? null, // state.loadEntity?.currentState
            options: state.loadEntity?.options?.diversity?.diversityFactor ?? null
        } as NumberWithOptions;
    }
);

