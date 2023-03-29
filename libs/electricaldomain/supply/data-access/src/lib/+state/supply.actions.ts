import { createAction, props } from '@ngrx/store';
import { Phase, TnEarthingSettings, TtEarthingSettings } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { ApplyResponse, SupplyEntity, ViewSupply } from './supply.models';
import { getSupplyEntities } from './supply.selectors';

export const initSupply = createAction('[Supply Page] Init');

export const loadSupplySuccess = createAction('[Supply/API] Load Supply Success', props<{ supply: SupplyEntity[] }>());

export const loadSupplyFailure = createAction('[Supply/API] Load Supply Failure', props<{ error: any }>());

export const addSupply = createAction('[Supply Page] Add', props<{ supply: SupplyEntity }>());
export const deleteSupply = createAction('[Supply Page] Delete', props<{ supply: SupplyEntity }>());

export const addSupplySuccess = createAction('[Supply/API] Add Supply Success', props<{ supply: SupplyEntity }>());

export const addSupplyFailure = createAction('[Supply/API] Add Supply Failure', props<{ error: any }>());

export const deleteSupplySuccess = createAction('[Supply/API] Delete Supply Success', props<{ supply: SupplyEntity }>());

export const deleteSupplyFailure = createAction('[Supply/API] Delete Supply Failure', props<{ error: any }>());

export const selectSupply = createAction('[Supply Page] Select', props<{ supplyId: string | number }>());

export const selectSupplySuccess = createAction('[Supply/API] Select Supply Success', props<{ supplyId: string | number }>());

export const selectSupplyFailure = createAction('[Supply/API] Select Supply Failure', props<{ error: any }>());


//Actual actions
export const initializeSupply = createAction('[Initialize Supply Options] Initialize', props<{projectId: string, supplyId: string}>());
// export const initializeSupplySuccess = createAction('[Supply/GetSupplyOptions] Init Success', props<{projectId: string, supplyId: string}>());
export const initializeSupplySuccess = createAction('[Supply/GetSupplyOptions] Init Success', props<{supply: SupplyEntity}>());
export const initializeSupplyFailure = createAction('[Supply/GetSupplyOptions] Init Failure', props<{error: any}>());

export const updateSupplyOptions = createAction('[Update Supply Options] Initialize', props<{projectId: string, supplyId: string, viewSupply: ViewSupply}>());
// export const updateSupplySuccess = createAction('[Supply/GetSupplyOptionsWithCurrentState] Update Success', props<{projectId: string, supplyId: string, viewSupply: ViewSupply}>());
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
