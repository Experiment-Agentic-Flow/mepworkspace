import { createAction, createActionGroup, emptyProps, props } from '@ngrx/store';
import { ApplyResponse, ElectricalConnectionType, MaxDisconnectionTimeMode } from '../../../../../common/data-access/src/lib/common.models';
import { CableConfig, CableEntity, CableEuroClassification, CableEuroClassificationOptions, CableLength, CableType, ConduitTrunkingMaterial, Cpc, EuroClass, GenericCpcConductor, GroupingArrangement,
    InstallationMethod, ReducedNeutral, SeparateCpcConductor, ViewCable} from './cable.models';

export const getCableOptions = createAction('[Get Cable Options]', props<{projectId: string, cableId: string}>());
export const getCableOptionsSuccess = createAction('[Get Cable Options] Success', props<{projectId: string, cableId: string, cable: CableEntity}>());
export const getCableOptionsFailure = createAction('[Get Cable Options] Failure', props<{error: any}>());

export const updateCableOptions = createAction('[Update Cable Options]', props<{projectId: string, cableId: string, cable: ViewCable}>());
export const updateCableOptionsSuccess = createAction('[Update Cable Options] Success', props<{cable: CableEntity}>());
export const updateCableOptionsFailure = createAction('[Update Cable Options] Failure', props<{error: any}>());

export const applyCableChanges = createAction('[Apply Cable Changes]', props<{projectId: string, cableId: string, cable: ViewCable}>());
export const applyCableChangesSuccess = createAction('[Apply Cable Changes] Success', props<{applyResponse: ApplyResponse}>());
export const applyCableChangesFailure = createAction('[Apply Cable Changes] Failure', props<{error: any}>());
export const emitCableTriggeredEvents = createAction('[Emit Cable Triggered Events]', props<{eventIds: string[]}>());
export const emitCableTriggeredEventsSuccess = createAction('[Emit Cable Triggered Events] Success');
export const emitCableTriggeredEventsFailure = createAction('[Emit Cable Triggered Events] Failure');

export const getCableEuroClassificationOptions = createAction('[Get Cable Euro Classification Options]', props<{euroClass: EuroClass}>());
export const getCableEuroClassificationOptionsSuccess = createAction('[Get Cable Euro Classification Options] Success', props<{cableEuroClassificationOptions: CableEuroClassificationOptions}>());
export const getCableEuroClassificationOptionsFailure = createAction('[Get Cable Euro Classification Options] Failure', props<{error: any}>());

export const getCalculatedCd = createAction('[Get Calculated Cd]');
export const getCalculatedCdSuccess = createAction('Get Calculated Cd Success', props<{calculatedCd: number | undefined}>());
export const getCalculatedCdFailure = createAction('Get Calculated Cd Failure', props<{error: any}>());

export const getCalculatedCs = createAction('[Get Calculated Cs]');
export const getCalculatedCsSuccess = createAction('Get Calculated Cs Success', props<{calculatedCs: number | undefined}>());
export const getCalculatedCsFailure = createAction('Get Calculated Cs Failure', props<{error: any}>());

export const getCalculatedCi = createAction('[Get Calculated Ci]');
export const getCalculatedCiSuccess = createAction('Get Calculated Ci Success', props<{calculatedCi: number | undefined}>());
export const getCalculatedCiFailure = createAction('Get Calculated Ci Failure', props<{error: any}>());

export const getCalculatedCa = createAction('[Get Calculated Ca]');
export const getCalculatedCaSuccess = createAction('Get Calculated Ca Success', props<{calculatedCa: number | undefined}>());
export const getCalculatedCaFailure = createAction('Get Calculated Ca Failure', props<{error: any}>());

export const setCableType = createAction('[Set Cable Type]', props<{cableType: CableType}>()); //TODO: Delete this action and related code.
export const setCableTypeId = createAction('[Set Cable Type]', props<{cableTypeId: number}>());
export const setCableEuroClassification = createAction('[Set Cable Euro Classification]', props<{cableEuroClassification: CableEuroClassification}>());
export const setInstallationMethod = createAction('[Set Installation Method]', props<{installationMethod: InstallationMethod}>());
export const setCableLength = createAction('[Set Cable Length]', props<{cableLength: CableLength}>());
export const setDepthOfLay = createAction('[Set Depth of Lay]', props<{depthOfLay: number}>());
export const setOverrideCd = createAction('[Set Override Cd]', props<{overrideCd: number}>());
export const setShouldOverrideCd = createAction('[Set Should Override Cd]', props<{shouldOverrideCd: boolean}>());
export const setSoilThermalResistivity = createAction('[Set Soil Thermal Resistivity]', props<{soilThermalResistivity: number}>());
export const setOverrideCs = createAction('[Set Override Cs]', props<{overrideCs: number}>());
export const setShouldOverrideCs = createAction('[Set Should Override Cs]', props<{ shouldOverrideCs: boolean }>());
export const setConfiguration = createAction('[Set Configuration]', props<{ configuration: CableConfig }>());
export const setConnectionType = createAction('[Set Cable Connection Type]', props<{connectionType: ElectricalConnectionType}>());
export const setDistance = createAction('[Set Distance]', props<{distance: number}>());
export const setOverrideCi = createAction('[Set Override Ci]', props<{overrideCi: number}>());
export const setShouldOverrideCi = createAction('[Set Should Override Ci]', props<{shouldOverrideCi: boolean}>());
export const setSizeId = createAction('[Set Size Id]', props<{sizeId: number}>());
export const setSizeIsAuto = createAction('[Set Size IsAuto]', props<{sizeIsAuto: boolean}>());
export const setTemperature = createAction('[Set Temperature]', props<{temperature: number}>());
export const setOverrideCa = createAction('[Set Override Ca]', props<{overrideCa: number}>());
export const setShouldOverrideCa = createAction('[Set Should Override Ca]', props<{shouldOverrideCa: boolean}>());
export const setReducedNeutral = createAction('[Set Reduced Neutral]', props<{reducedNeutral: ReducedNeutral}>());
export const setReducedNeutralSizeId = createAction('[Set Reduced Neutral Size Id]', props<{reducedNeutralSizeId: number}>());
export const setCompliesTo5226201Or5226204 = createAction('[Set CompliesTo5226201Or5226204]', props<{compliesTo5226201Or5226204: boolean}>());
export const setCompliesTo5226202Or5226203 = createAction('[Set CompliesTo5226202Or5226203]', props<{compliesTo5226202Or5226203: boolean}>());
export const setCompliesTo5226204 = createAction('[Set CompliesTo5226204]', props<{compliesTo5226204: boolean}>());
export const setMaxDisconnectionTimeMode = createAction('[Set Cable Max Disconnection Time Mode]', props<{ maxDisconnectionTimeMode: MaxDisconnectionTimeMode }>());
export const setDisconnectionTime = createAction('[Set Cable Disconnection Time]', props<{ disconnectionTime: number }>());
export const setNoInParallel = createAction('[Set No In Parallel]', props<{noInParallel: number}>());
export const setIsSpacedMoreThanTwo = createAction('[Set Is Spaced More Than Two]', props<{isSpacedMoreThanTwo: boolean}>());

export const setNoGroupedCircuits = createAction('[Set No. of Grouped Circuits]', props<{noGroupedCircuits: number}>());
export const setLiableToSimOverload = createAction('[Set Liable to Simulated Overload]', props<{isLiableToSimOverload: boolean}>());
export const setGroupingArrangement = createAction('[Set Grouping Arrangement]', props<{groupingArrangement: GroupingArrangement}>());
export const setNoOfSupports = createAction('[Set No of Supports]', props<{noOfSupports: number}>());

export const setOverrideCg = createAction('[Set Override Cg]', props<{overrideCg: number}>());
export const setShouldOverrideCg = createAction('[Set Should Override Cg]', props<{shouldOverrideCg: boolean}>());
export const setSpacing = createAction('[Set Spacing]', props<{spacing: number}>());
// export const setApplyEnabled = createAction('[Enable Apply button]', props<{isApplyEnabled: boolean}>());
export const setApplyingStatus = createAction('[Enable Applying]', props<{isApplying: boolean}>());

export const updateConduitTrunkingMaterial = createAction('[Upd. Conduit Trunking Material]', props<{ctMat: ConduitTrunkingMaterial}>());
export const initCpc = createAction('[Initialize Cpc]');
export const setCpc = createAction('[Set Cpc]', props<{cpc: Cpc}>());
export const setIntegralCpc = createAction('[Set Integral Cpc]', props<{integralCpc: GenericCpcConductor}>());
export const setSeparateCpc = createAction('[Set Separate Cpc]', props<{separateCpc: SeparateCpcConductor}>());
export const setArmouredCpc = createAction('[Set Armoured Cpc]', props<{armouredCpc: GenericCpcConductor}>());
export const setSheathedCpc = createAction('[Set Sheathed Cpc]', props<{sheathedCpc: GenericCpcConductor}>());
export const setEarthCpc = createAction('[Set Earth Cpc]', props<{earthCpc: GenericCpcConductor}>());
export const setMetallicTrunkingCpc = createAction('[Set Metallic Trunking Cpc]', props<{metallicTrunkingCpc: GenericCpcConductor}>());
export const setMetallicConduitCpc = createAction('[Set Metallic Conduit Cpc]', props<{metallicConduitCpc: GenericCpcConductor}>());

// =======================================================================================================================================

export const DetailsActions = createActionGroup({
    source: 'Details Settings',
    events: {
        'Details Valid': props<{ validationGroup:string, controlName: string }>(),
        'Details Invalid': props<{ validationGroup:string, controlName: string }>(),
    }
});
export const ConnectionActions = createActionGroup({
    source: 'Connection Settings',
    events: {
        'Connection Valid': props<{ validationGroup:string, controlName: string }>(),
        'Connection Invalid': props<{ validationGroup:string, controlName: string }>(),
    }
});
export const GroupingActions = createActionGroup({
    source: 'Grouping Settings',
    events: {
        'Grouping Valid': props<{ validationGroup:string, controlName: string }>(),
        'Grouping Invalid': props<{ validationGroup:string, controlName: string }>(),
    }
});
export const LegacyActions = createActionGroup({
    source: 'Legacy Settings',
    events: {
        'Legacy Valid': emptyProps(),
        'Legacy Invalid': emptyProps(),
    }
});
export const CableLogicActions = createActionGroup({
    source: 'Cable Logic',
    events: {
        'Cpc Checked': props<{isCpcChecked: boolean}>(),
    }
});
