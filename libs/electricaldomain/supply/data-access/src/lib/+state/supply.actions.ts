import { createAction, props } from '@ngrx/store';
import { Phase, PhaseConductorSizingMode, TnEarthingSettings, TtEarthingSettings, SystemEarthing, VoltageDropSettings } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { ApplyResponse, SupplyEntity, ViewSupply } from './supply.models';

export const initPage = createAction('[Supply Page] Init'); //TODO: Check if this can be removed too.
export const initializeSupply = createAction('[Initialize Supply Options] Initialize', props<{projectId: string, supplyId: string}>());
export const initializeSupplySuccess = createAction('[Supply/GetSupplyOptions] Init Success', props<{projectId: string, supplyId: string, supply: SupplyEntity}>());
export const initializeSupplyFailure = createAction('[Supply/GetSupplyOptions] Init Failure', props<{error: any}>());

export const updateSupplyOptions = createAction('[Update Supply Options] Initialize', props<{projectId: string, supplyId: string, viewSupply: ViewSupply}>());
export const updateSupplyOptionsSuccess = createAction('[Supply/GetSupplyOptionsWithCurrentState] Update Success', props<{supply: SupplyEntity}>());
export const updateSupplyOptionsFailure = createAction('[Supply/GetSupplyOptionsWithCurrentState] Update Failure', props<{error: any}>());

export const update1PhaseVoltage = createAction('[Update 1p voltage]', props<{voltage: number}>());
export const update1PhaseVoltageSuccess = createAction('[Calculation/GetSinglePhaseNominalVoltage}] Upd Success', props<{voltage: number}>());
export const update1PhaseVoltageFailure = createAction('[Calculation/GetSinglePhaseNominalVoltage}] Upd Failure', props<{error: any}>());

export const update3PhaseVoltage = createAction('[Update 3p voltage]', props<{voltage: number}>());
export const update3PhaseVoltageSuccess = createAction('[Calculation/GetThreePhaseNominalVoltage}] Upd Success', props<{voltage: number}>());
export const update3PhaseVoltageFailure = createAction('[Calculation/GetThreePhaseNominalVoltage}] Upd Failure', props<{error: any}>());

export const updateTnFaultLevels = createAction('[Update Tn FaultLevels]', props<{phase: Phase}>());
export const updateTnFaultLevelsSuccess = createAction('[Calculation/CalculateTnFaultLevels}] Upd Success', props<{tbFaultLevels: TnEarthingSettings}>());
export const updateTnFaultLevelsFailure = createAction('[Calculation/CalculateTnFaultLevels}] Upd Failure', props<{error: any}>());

export const updateTtFaultLevels = createAction('[Update Tt FaultLevels]', props<{phase: Phase}>());
export const updateTtFaultLevelsSuccess = createAction('[Calculation/CalculateTtFaultLevels}] Upd Success', props<{tbFaultLevels: TtEarthingSettings}>());
export const updateTtFaultLevelsFailure = createAction('[Calculation/CalculateTtFaultLevels}] Upd Failure', props<{error: any}>());

export const updateSupply = createAction('[Update Supply]', props<{projectId: string, supplyId: string, viewSupply: ViewSupply}>());
export const updateSupplySuccess = createAction('[Supply/Apply] Update Success', props<{applyResponse: ApplyResponse}>());
export const updateSupplyFailure = createAction('[Supply/Apply] Update Failure', props<{error: any}>());

export const setPhase = createAction('[Set phase]', props<{phase: Phase}>());
export const setFrequency = createAction('[Set frequency]', props<{frequency: number}>());
export const set3PhaseVoltage = createAction('[Set 3 phase voltage]', props<{voltage: number}>());
export const set1PhaseVoltage = createAction('[Set 1 phase voltage]', props<{voltage: number}>());
export const setPhaseConductorSizingMode = createAction('[Set phase conductor sizing mode]', props<{phaseConductorSizingMode: PhaseConductorSizingMode}>());
export const setNumberInParallel = createAction('[Set number in parallel]', props<{numberInParallel: number}>());
export const setSystemEarthing = createAction('[Set system earthing]', props<{systemEarthing: SystemEarthing}>());
export const setProtectiveEquipotentialBonding = createAction('[Set protective equipotential bonding]', props<{protectiveEquipotentialBonding: boolean}>());
export const setVoltageDropSettings = createAction('[Set voltage drop limit settings]', props<{voltageDropSettings: VoltageDropSettings}>());
export const fetchVoltageDropSettingsOptions = createAction('[Fetch voltage drop limit settings options]', props<{voltageDropSettings: VoltageDropSettings}>());