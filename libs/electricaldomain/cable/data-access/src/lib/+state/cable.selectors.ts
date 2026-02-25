import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CABLE_FEATURE_KEY, CableState } from './cable.reducer';
import { Dictionary, NumberWithOptions, ElectableNumberWithOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

// Lookup the 'Cable' feature state managed by NgRx
export const getCableState = createFeatureSelector<CableState>(CABLE_FEATURE_KEY);

export const fetchedProjectId = createSelector(getCableState, (state: CableState) => state.projectId);
export const fetchedCableId = createSelector(getCableState, (state: CableState) => state.cableId);
export const isLoaded = createSelector(getCableState, (state: CableState) => state.loaded);
export const fetchedCable = createSelector(getCableState, (state: CableState) => state.cableEntity?.currentState);
export const fetchedCableTypeOptions = createSelector(getCableState, (state: CableState) => state.cableEntity?.options?.cableType);
export const fetchedEuroClassificationOptions = createSelector(getCableState, (state: CableState) => state.cableEntity?.options?.euroClassification);
export const fetchedLengthOptions = createSelector(getCableState, (state: CableState) => state.cableEntity?.options?.cableLength);
export const fetchedInstallationMethodOptions = createSelector(getCableState, (state: CableState) => state.cableEntity?.options?.installationMethod);
export const fetchedInGroundPropertiesOptions = createSelector(getCableState, (state: CableState) => state.cableEntity?.options?.inGroundProperties);
export const fetchedCalculatedCd = createSelector(getCableState, (state: CableState) => state.calculatedValues?.calculatedCd);
export const fetchedCalculatedCs = createSelector(getCableState, (state: CableState) => state.calculatedValues?.calculatedCs);
export const fetchedConfigurationOptions = createSelector(getCableState, (state: CableState) => state.cableEntity?.options?.configuration);
export const fetchedthermalInsulationOptions = createSelector(getCableState, (state: CableState) => state.cableEntity?.options?.thermalInsulation);
export const fetchedCalculatedCi = createSelector(getCableState, (state: CableState) => state.calculatedValues?.calculatedCi);
export const fetchedCalculatedCa = createSelector(getCableState, (state: CableState) => state.calculatedValues?.calculatedCa);
export const fetchedSizeOptions = createSelector(getCableState, (state: CableState) => state.cableEntity?.options?.size);
export const fetchedCableThermalSettingsOptions = createSelector(getCableState, (state: CableState) => state.cableEntity?.options?.cableThermalSettings);
export const fetchedDefaultTemperature = createSelector(getCableState, (state: CableState) => state.cableEntity?.options?.cableThermalSettings?.defaultTemperature);
export const fetchedCableNeutralSettingOptions = createSelector(getCableState, (state: CableState) => state.cableEntity?.options?.cableNeutralSetting);
export const fetchedComplianceRulesOptions = createSelector(getCableState, (state: CableState) => state.cableEntity?.options?.complianceRules);
export const fetchedEarthFaultDisconnectionTimeOptions = createSelector(getCableState, (state: CableState) => state.cableEntity?.options?.earthFaultDisconnectionTime);
export const fetchedParallelCablesSettingsOptions = createSelector(getCableState, (state: CableState) => state.cableEntity?.options?.parallelCablesSettings);
export const regulation = createSelector(getCableState, (state:CableState) => state.cableEntity?.options?.regulation);

export const cableTypeId = createSelector(getCableState, (state: CableState) => state.cableEntity?.currentState?.cableType?.id);
export const cableEuroClass = createSelector(getCableState, (state: CableState) => state.cableEntity?.currentState?.euroClassification);
export const neutralSizeSetting = createSelector(getCableState, (state: CableState) => state.cableEntity?.currentState?.cableNeutralSetting);
export const groupedCablesSettings = createSelector(getCableState, (state: CableState) => state.cableEntity?.currentState?.groupedCablesSettings);
export const groupedCablesSettingsOptions = createSelector(getCableState, (state: CableState) => state.cableEntity?.options?.groupedCablesSettings);
export const instMethod = createSelector(getCableState, (state: CableState) => state.cableEntity?.currentState?.installationMethod);
export const cableConfig = createSelector(getCableState, (state: CableState) => state.cableEntity?.currentState?.configuration);
export const thermalSettings = createSelector(getCableState, (state: CableState) => state.cableEntity?.currentState?.cableThermalSettings);
export const length = createSelector(getCableState, (state: CableState) => state.cableEntity?.currentState?.cableLength);
export const size = createSelector(getCableState, (state: CableState) => state.cableEntity?.currentState?.size);
export const complianceRules = createSelector(getCableState, (state: CableState) => state.cableEntity?.currentState?.complianceRules);
export const inGroundProperties = createSelector(getCableState, (state: CableState) => state.cableEntity?.currentState?.inGroundProperties);
export const thermalInsulation = createSelector(getCableState, (state: CableState) => state.cableEntity?.currentState?.thermalInsulation);
export const parallelCables = createSelector(getCableState, (state: CableState) => state.cableEntity?.currentState?.parallelCablesSettings);
export const isApplying = createSelector(getCableState, (state: CableState) => state.isApplying);
export const selectBulkCables = createSelector(getCableState, (state: CableState) => state.bulkCables);
export const selectBulkCablesLoaded = createSelector(getCableState, (state: CableState) => state.bulkCablesLoaded);
export const selectError = createSelector(
    getCableState,
    (state: CableState) => state.error ?? null
);

export const selectValidationErrors = createSelector(
    getCableState,
    (state: CableState) => state.validationErrors
);

export const selectDetailsValidationErrors = createSelector(
    selectValidationErrors,
    (validationErrors: Dictionary<string, Dictionary<string, boolean>>) => validationErrors['Details'] ?? {}
);
export const selectHasDetailsValidationErrors = createSelector(
    isLoaded,
    selectDetailsValidationErrors,
    (isLoaded: boolean, validationErrors: Dictionary<string, boolean>) => isLoaded && (Object.keys(validationErrors).length !== 0)
);

export const selectConnectionValidationErrors = createSelector(
    selectValidationErrors,
    (validationErrors: Dictionary<string, Dictionary<string, boolean>>) => validationErrors['Connection'] ?? {}
);
export const selectHasConnectionValidationErrors = createSelector(
    isLoaded,
    selectConnectionValidationErrors,
    (isLoaded: boolean, validationErrors: Dictionary<string, boolean>) => isLoaded && (Object.keys(validationErrors).length !== 0)
);

export const selectGroupingValidationErrors = createSelector(
    selectValidationErrors,
    (validationErrors: Dictionary<string, Dictionary<string, boolean>>) => validationErrors['Grouping'] ?? {}
);
export const selectHasGroupingValidationErrors = createSelector(
    isLoaded,
    selectGroupingValidationErrors,
    (isLoaded: boolean, validationErrors: Dictionary<string, boolean>) => isLoaded && (Object.keys(validationErrors).length !== 0)
);

export const selectCpcValidationErrors = createSelector(
    selectValidationErrors,
    (validationErrors: Dictionary<string, Dictionary<string, boolean>>) => validationErrors['CPC'] ?? {}
);
export const selectHasCpcValidationErrors = createSelector(
    isLoaded,
    selectCpcValidationErrors,
    (isLoaded: boolean, validationErrors: Dictionary<string, boolean>) => isLoaded && (Object.keys(validationErrors).length !== 0)
);


export const selectIsCpcChecked = createSelector(
    getCableState,
    (state: CableState) => state.isCpcChecked
);

export const isInputEnabled = createSelector(
    isLoaded,
    selectError,
    (isLoaded, error) => isLoaded && (error === null)
);

export const isApplyEnabled = createSelector(
    isInputEnabled,
    selectValidationErrors,
    selectIsCpcChecked,
    (isInputEnabledValue, validationErrors, isCpcChecked) =>
        isInputEnabledValue &&
        Object.values(validationErrors).every(subDictionary => Object.keys(subDictionary).length === 0) &&
        isCpcChecked
);

export const selectNoInGroupWithOptions = createSelector(
    getCableState,
    (state: CableState) => {
        return {
            value: state.cableEntity?.currentState?.groupedCablesSettings?.noInGroup ?? null,
            options: state.cableEntity?.options?.groupedCablesSettings?.noInGroup ?? null
        } as NumberWithOptions;
    }
);
export const selectNoInParallelWithOptions = createSelector(
    getCableState,
    (state: CableState) => {
        return {
            value: state.cableEntity?.currentState?.parallelCablesSettings?.noInParallel ?? null,
            options: state.cableEntity?.options?.parallelCablesSettings?.noInParallel ?? null
        } as NumberWithOptions;
    }
);
export const selectDepthOfLayWithOptions = createSelector(
    getCableState,
    (state: CableState) => {
        return {
            value: state.cableEntity?.currentState?.inGroundProperties?.depthOfLay ?? null,
            options: state.cableEntity?.options?.inGroundProperties?.depthOfLay ?? null
        } as NumberWithOptions;
    }
);
export const selectOverrideCdWithOptions = createSelector(
    getCableState,
    (state: CableState) => {
        return {
            value: state.cableEntity?.currentState?.inGroundProperties?.overrideCd ?? null,
            options: state.cableEntity?.options?.inGroundProperties?.overrideCd ?? null,
            elected: state.cableEntity?.currentState?.inGroundProperties?.shouldOverrideCd ?? null
        } as ElectableNumberWithOptions;
    }
);
export const selectDistanceWithOptions = createSelector(
    getCableState,
    (state: CableState) => {
        return {
            value: state.cableEntity?.currentState?.thermalInsulation?.distance ?? null,
            options: state.cableEntity?.options?.thermalInsulation?.distance ?? null
        } as NumberWithOptions;
    }
);
export const selectOverrideCiWithOptions = createSelector(
    getCableState,
    (state: CableState) => {
        return {
            value: state.cableEntity?.currentState?.thermalInsulation?.overrideCi ?? null,
            options: state.cableEntity?.options?.thermalInsulation?.overrideCi ?? null
        } as NumberWithOptions;
    }
);
export const selectOverrideCgWithOptions = createSelector(
    getCableState,
    (state: CableState) => {
        return {
            value: state.cableEntity?.currentState?.groupedCablesSettings?.overrideCg ?? null,
            options: state.cableEntity?.options?.groupedCablesSettings?.overrideCg ?? null
        } as NumberWithOptions;
    }
);
export const selectSpacingWithRangeOptions = createSelector(
    getCableState,
    (state: CableState) => {
        return {
            value: state.cableEntity?.currentState?.groupedCablesSettings?.spacing ?? null,
            options: state.cableEntity?.options?.groupedCablesSettings?.spacing.rangeOptions ?? null
        } as NumberWithOptions;
    }
);
export const selectCableLengthWithOptions = createSelector(
    getCableState,
    (state: CableState) => {
        return {
            value: state.cableEntity?.currentState?.cableLength?.length ?? null,
            options: state.cableEntity?.options?.cableLength?.length ?? null
        } as NumberWithOptions;
    }
);
export const selectOverrideDesignAllowanceWithOptions = createSelector(
    getCableState,
    (state: CableState) => {
        return {
            value: state.cableEntity?.currentState?.cableLength?.overrideDesignAllowance ?? null,
            options: state.cableEntity?.options?.cableLength?.overrideDesignAllowance ?? null
        } as NumberWithOptions;
    }
);
export const selectSoilThermalResistivityWithOptions = createSelector(
    getCableState,
    (state: CableState) => {
        return {
            value: state.cableEntity?.currentState?.inGroundProperties?.soilThermalResistivity ?? null,
            options: state.cableEntity?.options?.inGroundProperties?.soilThermalResistivity ?? null
        } as NumberWithOptions;
    }
);
export const selectOverrideCsWithOptions = createSelector(
    getCableState,
    (state: CableState) => {
        return {
            value: state.cableEntity?.currentState?.inGroundProperties?.overrideCs ?? null,
            options: state.cableEntity?.options?.inGroundProperties?.overrideCs ?? null,
            elected: state.cableEntity?.currentState?.inGroundProperties?.shouldOverrideCs ?? null
        } as ElectableNumberWithOptions;
    }
);
export const selectTemperatureWithOptions = createSelector(
    getCableState,
    (state: CableState) => {
        return {
            value: state.cableEntity?.currentState?.cableThermalSettings?.temperature ?? null,
            options: state.cableEntity?.options?.cableThermalSettings?.temperature ?? null
        } as NumberWithOptions;
    }
);
export const selectOverrideCaWithOptions = createSelector(
    getCableState,
    (state: CableState) => {
        return {
            value: state.cableEntity?.currentState?.cableThermalSettings?.overrideCa ?? null,
            options: state.cableEntity?.options?.cableThermalSettings?.overrideCa ?? null,
            elected: state.cableEntity?.currentState?.cableThermalSettings?.shouldOverrideCa ?? null
        } as ElectableNumberWithOptions;
    }
);

export const groupedNoInGroup = createSelector(getCableState, (state: CableState) => state.cableEntity?.currentState?.groupedCablesSettings?.noInGroup);
export const groupedNoInGroupOpts = createSelector(getCableState, (state: CableState) => state.cableEntity?.options?.groupedCablesSettings?.noInGroup);
export const groupedIsSimultaneousLoad = createSelector(getCableState, (state: CableState) => state.cableEntity?.currentState?.groupedCablesSettings?.isSimultaneousOverload);
export const groupedIsSimultaneousLoadOpts = createSelector(getCableState, (state: CableState) => state.cableEntity?.options?.groupedCablesSettings?.isSimultaneousOverload);
export const groupingArrangement = createSelector(getCableState, (state: CableState) => state.cableEntity?.currentState?.groupedCablesSettings?.groupingArrangement);
export const groupingArrangementOpts = createSelector(getCableState, (state: CableState) => state.cableEntity?.options?.groupedCablesSettings?.groupingArrangement);
export const groupedNoOfSupports = createSelector(getCableState, (state: CableState) => state.cableEntity?.currentState?.groupedCablesSettings?.noOfSupports);
export const groupedNoOfSupportsOpts = createSelector(getCableState, (state: CableState) => state.cableEntity?.options?.groupedCablesSettings?.noOfSupports);
export const calculatedCg = createSelector(getCableState, (state: CableState) => state.cableEntity?.options?.groupedCablesSettings?.calculatedCg);
export const shouldOverrideCg = createSelector(getCableState, (state: CableState) => state.cableEntity?.currentState?.groupedCablesSettings?.shouldOverrideCg);
export const shouldOverrideCgOpts = createSelector(getCableState, (state: CableState) => state.cableEntity?.options?.groupedCablesSettings?.shouldOverrideCg);
export const overrideCg = createSelector(getCableState, (state: CableState) => state.cableEntity?.currentState?.groupedCablesSettings?.overrideCg);
export const overrideCgOpts = createSelector(getCableState, (state: CableState) => state.cableEntity?.options?.groupedCablesSettings?.overrideCg);
export const spacing = createSelector(getCableState, (state: CableState) => state.cableEntity?.currentState?.groupedCablesSettings?.spacing);
export const spacingOpts = createSelector(getCableState, (state: CableState) => state.cableEntity?.options?.groupedCablesSettings?.spacing);

export const conduitTrunkingMaterial = createSelector(getCableState, (state: CableState) => state.cableEntity?.currentState?.conduitTrunkingMaterial);
export const conduitTrunkingMaterialOpts = createSelector(getCableState, (state: CableState) => state.cableEntity?.options?.conduitTrunkingMaterial);

export const cpc = createSelector(getCableState, (state: CableState) => state.cableEntity?.currentState?.cpc);
export const cpcOptions = createSelector(getCableState, (state: CableState) => state.cableEntity?.options?.cpc);
export const separateCpc = createSelector(getCableState, (state: CableState) => state.cableEntity?.currentState?.cpc?.separateConductor);
export const separateCpcOptions = createSelector(getCableState, (state: CableState) => state.cableEntity?.options?.cpc?.separateConductor);
export const integralCpc = createSelector(getCableState, (state: CableState) => state.cableEntity?.currentState?.cpc?.integralConductor);
export const integralCpcOptions = createSelector(getCableState, (state: CableState) => state.cableEntity?.options?.cpc?.integralConductor);
export const armouredCpc = createSelector(getCableState, (state: CableState) => state.cableEntity?.currentState?.cpc?.armouredConductor);
export const armouredCpcOptions = createSelector(getCableState, (state: CableState) => state.cableEntity?.options?.cpc?.armouredConductor);
export const sheathedCpc = createSelector(getCableState, (state: CableState) => state.cableEntity?.currentState?.cpc?.sheathedConductor);
export const sheathedCpcOptions = createSelector(getCableState, (state: CableState) => state.cableEntity?.options?.cpc?.sheathedConductor);
export const earthCpc = createSelector(getCableState, (state: CableState) => state.cableEntity?.currentState?.cpc?.earthConductor);
export const earthCpcOptions = createSelector(getCableState, (state: CableState) => state.cableEntity?.options?.cpc?.earthConductor);
export const metallicTrunkingCpc = createSelector(getCableState, (state: CableState) => state.cableEntity?.currentState?.cpc?.metallicTrunking);
export const metallicTrunkingCpcOptions = createSelector(getCableState, (state: CableState) => state.cableEntity?.options?.cpc?.metallicTrunking);
export const metallicConduitCpc = createSelector(getCableState, (state: CableState) => state.cableEntity?.currentState?.cpc?.metallicConduit);
export const metallicConduitCpcOptions = createSelector(getCableState, (state: CableState) => state.cableEntity?.options?.cpc?.metallicConduit);

export const connectionType = createSelector(getCableState, (state: CableState) => state.cableEntity?.currentState?.connectionType);
export const connectionTypeOptions = createSelector(getCableState, (state: CableState) => state.cableEntity?.options?.connectionType);


export const overriddenDesignAllowance = createSelector(getCableState, (state: CableState) => state.cableEntity?.currentState?.cableLength?.overrideDesignAllowance);
export const cableSizeId = createSelector(getCableState, (state: CableState) => state.cableEntity?.currentState?.size?.id);
export const neutralCableSizeId = createSelector(getCableState, (state: CableState) => state.cableEntity?.currentState?.cableNeutralSetting?.reducedNeutralSizeId);
export const euroClassification = createSelector(getCableState, (state: CableState) => state.cableEntity?.currentState?.euroClassification?.euroClass);
export const projectId = createSelector(getCableState, (state: CableState) => state.projectId);
export const cableId = createSelector(getCableState, (state: CableState) => state.cableId);
