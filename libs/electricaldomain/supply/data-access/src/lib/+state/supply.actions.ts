import { createAction, props } from '@ngrx/store';
import { ApplyResponse, Phase, PhaseConductorSizingMode, TnEarthingSettings, TtEarthingSettings, SystemEarthing, VoltageDropSettings, FaultLevels, TnEarthingSettingsOptions, TnFaultLevelRequest, FaultLevelsResponse, ElectricalConnectionType, SpecificPhase } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { SupplyEntity, ViewSupply } from './supply.models';

// Action that was purposely created when in need of doing nothing.
export const noAction = createAction('[No Action]');

export const initPage = createAction('[Supply Page] Init'); //TODO: Check if this can be removed too.
export const initializeSupply = createAction('[Initialize Supply Options] Initialize', props<{projectId: string, supplyId: string}>());
export const initializeSupplySuccess = createAction('[Supply/GetSupplyOptions] Init Success', props<{projectId: string, supplyId: string, supply: SupplyEntity}>());
export const initializeSupplyFailure = createAction('[Supply/GetSupplyOptions] Init Failure', props<{error: any}>());

export const updateSupplyOptions = createAction('[Update Supply Options] Initialize', props<{projectId: string, supplyId: string, viewSupply: ViewSupply, withUlteriorGetPhaseFaultLevels: boolean}>());
export const updateSupplyOptionsSuccess = createAction('[Supply/GetSupplyOptionsWithCurrentState] Update Success', props<{supply: SupplyEntity, withUlteriorGetPhaseFaultLevels: boolean}>());
export const updateSupplyOptionsFailure = createAction('[Supply/GetSupplyOptionsWithCurrentState] Update Failure', props<{error: any}>());

export const update1PhaseVoltage = createAction('[Update 1p voltage]', props<{voltage: number}>());
export const update1PhaseVoltageSuccess = createAction('[Calculation/GetSinglePhaseNominalVoltage}] Upd Success', props<{voltage: number}>());
export const update1PhaseVoltageFailure = createAction('[Calculation/GetSinglePhaseNominalVoltage}] Upd Failure', props<{error: any}>());

export const update3PhaseVoltage = createAction('[Update 3p voltage]', props<{voltage: number}>());
export const update3PhaseVoltageSuccess = createAction('[Calculation/GetThreePhaseNominalVoltage}] Upd Success', props<{voltage: number}>());
export const update3PhaseVoltageFailure = createAction('[Calculation/GetThreePhaseNominalVoltage}] Upd Failure', props<{error: any}>());

export const updateTnFaultLevels = createAction('[Update Tn FaultLevels]', props<{phaseCount: number}>());
export const updateTnFaultLevelsSuccess = createAction('[Calculation/CalculateTnFaultLevels}] Upd Success', props<{tbFaultLevels: TnEarthingSettings}>());
export const updateTnFaultLevelsFailure = createAction('[Calculation/CalculateTnFaultLevels}] Upd Failure', props<{error: any}>());

export const updateTtFaultLevels = createAction('[Update Tt FaultLevels]', props<{phase: number}>());
export const updateTtFaultLevelsSuccess = createAction('[Calculation/CalculateTtFaultLevels}] Upd Success', props<{tbFaultLevels: TtEarthingSettings}>());
export const updateTtFaultLevelsFailure = createAction('[Calculation/CalculateTtFaultLevels}] Upd Failure', props<{error: any}>());

export const updateSupply = createAction('[Update Supply]', props<{projectId: string, supplyId: string, viewSupply: ViewSupply}>());
export const updateSupplySuccess = createAction('[Supply/Apply] Update Success', props<{applyResponse: ApplyResponse}>());
export const updateSupplyFailure = createAction('[Supply/Apply] Update Failure', props<{error: any}>());
export const emitSupplyTriggeredEvents = createAction('[Emit Supply Triggered Events]', props<{eventIds: string[]}>());
export const emitSupplyTriggeredEventsSuccess = createAction('[Emit Supply Triggered Events] Success');
export const emitSupplyTriggeredEventsFailure = createAction('[Emit Supply Triggered Events] Failure');

// The "typeOfFaultLevel" can have the value "Earth" for earth type or "Phase" for phase (line) type.
// The "changedProperty" represents the property that is being changed by the user, can be either Phase, NominalVoltage, FaultCurrent, PowerFactor, Ze, Re or Xe.
export const getFaultLevels = createAction('[Get Fault Levels]', props<{typeOfFaultLevel: string, changedProperty: string, withUlteriorGetEarthFaultLevels: boolean}>());
export const getFaultLevelsSuccess = createAction('Get Fault Levels Upd Success', props<{typeOfFaultLevel: string, faultLevels: FaultLevels, withUlteriorGetEarthFaultLevels: boolean}>());
export const getFaultLevelsFailure = createAction('Get Fault Levels Upd Failure', props<{error: any}>());

export const setConnectionType = createAction('[Set Supply Connection Type]', props<{connectionType: ElectricalConnectionType}>());
export const setSpecificPhase = createAction('[Set Supply Specific phase]', props<{specificPhase: SpecificPhase}>());
export const setFrequency = createAction('[Set frequency]', props<{frequency: number}>());
export const set3PhaseVoltage = createAction('[Set 3 phase voltage]', props<{voltage: number}>());
export const set1PhaseVoltage = createAction('[Set 1 phase voltage]', props<{voltage: number}>());
export const setPhaseConductorSizingMode = createAction('[Set phase conductor sizing mode]', props<{phaseConductorSizingMode: PhaseConductorSizingMode}>());
export const setNumberInParallel = createAction('[Set number in parallel]', props<{numberInParallel: number}>());
export const setSystemEarthing = createAction('[Set system earthing]', props<{systemEarthing: SystemEarthing}>());
export const setProtectiveEquipotentialBonding = createAction('[Set protective equipotential bonding]', props<{protectiveEquipotentialBonding: boolean}>());
export const setVoltageDropSettings = createAction('[Set voltage drop limit settings]', props<{voltageDropSettings: VoltageDropSettings}>());
export const fetchVoltageDropSettingsOptions = createAction('[Fetch voltage drop limit settings options]', props<{voltageDropSettings: VoltageDropSettings}>());

// The "typeOfFaultLevel" can have the value "Earth" for earth type or "Phase" for phase (line) type.
export const setFaultLevelFaultCurrent = createAction('[Set fault level fault current]', props<{typeOfFaultLevel: string, faultLevelFaultCurrent: number}>());
export const setFaultLevelPowerFactor = createAction('[Set fault level power factor]', props<{typeOfFaultLevel: string, faultLevelPowerFactor: number}>());
export const setFaultLevelZe = createAction('[Set fault level ze]', props<{typeOfFaultLevel: string, faultLevelZe: number}>());
export const setFaultLevelRe = createAction('[Set fault level re]', props<{typeOfFaultLevel: string, faultLevelRe: number}>());
export const setFaultLevelXe = createAction('[Set fault level xe]', props<{typeOfFaultLevel: string, faultLevelXe: number}>());

export const setTnEarthingSettings = createAction('[Set tn earthing settings]', props<{tnEarthingSettings: TnEarthingSettings, phase: Phase, isRequiredFetchingOption: boolean}>());
export const fetchTnEarthingSettingsOptions = createAction('[Fetch tn earthing settings options]', props<{tnEarthingSettings: TnEarthingSettings, phase: Phase}>());
export const fetchTnEarthingSettingsOptionsSuccess = createAction('[Supply/tnearthing/{phase}] Upd Success', props<{tnEarthingSettingsOptions: TnEarthingSettingsOptions}>());
export const fetchTnEarthingSettingsOptionsFailure = createAction('[Supply/tnearthing/{phase}] Upd Failure', props<{error: any}>());
export const calcFaultLevelByTnSupply = createAction('[Calculate fault level by tn supply systme]');
export const calcFaultLevelByTnSupplySuccess = createAction('[Calculation/tnfaultlevels] Upd Success', props<{faultLevelResponse: FaultLevelsResponse}>());
export const calcFaultLevelByTnSupplyFailure = createAction('[Calculation/tnfaultlevels] Upd Failure', props<{error: any}>());

export const setSupplyName = createAction('[Set supply name]', props<{supplyName: string}>());
export const setSupplyDesc = createAction('[Set supply desc]', props<{supplyDesc: string}>());

export const validityChecked = createAction(
    '[Supply Settings] Validity Checked',
     props<{ isValid: boolean, validationSection:string, validationGroup:string, validationName: string }>()
);
export const groupValidityAsserted = createAction(
    '[Supply Settings] Group Validity Asserted',
     props<{ validationSection:string, validationGroup:string }>()
);
export const subGroupValidityAsserted = createAction(
    '[Supply Settings] Subgroup Validity Asserted',
     props<{ validationSection:string, validationGroup:string, validationNameStartsWith: string }>()
);