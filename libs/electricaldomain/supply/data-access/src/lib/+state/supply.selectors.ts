import { createFeatureSelector, createSelector } from '@ngrx/store';

import { SUPPLY_FEATURE_KEY, SupplyState} from './supply.reducer';
import { Dictionary } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import * as CommonConstants from 'libs/electricaldomain/common/data-access/src/lib/common.constants';


// Lookup the 'Supply' feature state managed by NgRx
export const getSupplyState = createFeatureSelector<SupplyState>(SUPPLY_FEATURE_KEY);

export const fetchedProjectId = createSelector(getSupplyState, (state: SupplyState) => state.projectId);
export const fetchedSupplyId= createSelector(getSupplyState, (state: SupplyState) => state.supplyId);
export const fetchedSupply = createSelector(getSupplyState, (state: SupplyState) => state.supplyEntity?.currentState);
export const fetchedFrequencyOptions = createSelector(getSupplyState, (state: SupplyState) => state.supplyEntity?.options?.frequency);
export const isLoaded = createSelector(getSupplyState, (state: SupplyState) => state.loaded);
export const isApplying = createSelector(getSupplyState, (state: SupplyState) => state.isApplying);
export const fetchedNominalThreePhaseVoltageOptions = createSelector(getSupplyState, (state: SupplyState) => state.supplyEntity?.options?.nominalThreePhaseVoltage);
export const fetchedNominalSinglePhaseVoltageOptions = createSelector(getSupplyState, (state: SupplyState) => state.supplyEntity?.options?.nominalSinglePhaseVoltage);
export const fetchedPhaseConductorSizingModeOptions = createSelector(getSupplyState, (state: SupplyState) => state.supplyEntity?.options?.phaseConductorSizingMode);
export const fetchedVoltageDropSettingOptions = createSelector(getSupplyState, (state: SupplyState) => state.supplyEntity?.options?.voltageDropSettings);
export const fetchedNumberInParallelOptions = createSelector(getSupplyState, (state: SupplyState) => state.supplyEntity?.options?.numberInParallel);
export const fetchedNumberInParallel = createSelector(getSupplyState, (state: SupplyState) => state.supplyEntity?.currentState?.numberInParallel);
export const fetchedSystemEarthingOptions = createSelector(getSupplyState, (state: SupplyState) => state.supplyEntity?.options?.systemEarthing);

export const connectionType = createSelector(getSupplyState, (state: SupplyState) => state.supplyEntity?.currentState?.connectionType);
export const connectionTypeOptions = createSelector(getSupplyState, (state: SupplyState) => state.supplyEntity?.options?.connectionType);
export const specificPhase = createSelector(getSupplyState, (state: SupplyState) => state.supplyEntity?.currentState?.specificPhase);
export const specificPhaseOptions = createSelector(getSupplyState, (state: SupplyState) => state.supplyEntity?.options?.specificPhase);

export const nominalSinglePhaseVoltage = createSelector(getSupplyState, (state: SupplyState) => state.supplyEntity?.currentState?.nominalSinglePhaseVoltage);

export const phaseFaultLevels = createSelector(getSupplyState, (state: SupplyState) => state.supplyEntity?.currentState?.phaseFaultLevels);
export const phaseFaultLevelsOptions = createSelector(getSupplyState, (state: SupplyState) => state.supplyEntity?.options?.phaseFaultLevels);
export const earthFaultLevels = createSelector(getSupplyState, (state: SupplyState) => state.supplyEntity?.currentState?.earthFaultLevels);
export const earthFaultLevelsOptions = createSelector(getSupplyState, (state: SupplyState) => state.supplyEntity?.options?.earthFaultLevels);

export const selectError = createSelector(
    getSupplyState,
    (state: SupplyState) => state.error ?? null
);

export const selectValidationErrors = createSelector(
    getSupplyState,
    (state: SupplyState) => state.validationErrors
);

export const selectConnectionAndVoltageValidationErrors = createSelector(
    selectValidationErrors,
    (validationErrors: Dictionary<string, Dictionary<string, boolean>>) => 
        validationErrors[CommonConstants.ConnectionAndVoltage] ?? {}
);
export const selectHasConnectionAndVoltageValidationErrors = createSelector(
    isLoaded,
    selectConnectionAndVoltageValidationErrors,
    (isLoaded: boolean, validationErrors: Dictionary<string, boolean>) => isLoaded && (Object.keys(validationErrors).length !== 0)
);

export const selectFaultConditionsValidationErrors = createSelector(
    selectValidationErrors,
    (validationErrors: Dictionary<string, Dictionary<string, boolean>>) => validationErrors[CommonConstants.FaultConditions] ?? {}
);
export const selectHasFaultConditionsValidationErrors = createSelector(
    isLoaded,
    selectFaultConditionsValidationErrors,
    (isLoaded: boolean, validationErrors: Dictionary<string, boolean>) => isLoaded && (Object.keys(validationErrors).length !== 0)
);

export const isInputEnabled = createSelector(
    isLoaded,
    isApplying,
    selectError,
    (isLoaded, isApplying, error) => isLoaded && !isApplying && (error === null)
);

export const isApplyEnabled = createSelector(
    isLoaded,
    selectError,
    selectValidationErrors,
    (isLoaded, error, validationErrors) =>
        isLoaded && (error === null) && 
        Object.values(validationErrors).every(subDictionary => Object.keys(subDictionary).length === 0)
);

// "mep-supply-tnsystem" is disabled for the moment, so there is no need to use fetchedTnEarthingSettingOptions
// export const fetchedTnEarthingSettingOptions = createSelector(getSupplyState, (state: SupplyState) => state.supplyEntity?.options?.tnEarthingSettings);