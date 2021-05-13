import { Contract } from '@hcworkspace/data-models/estimate-models';
import { createAction, props } from '@ngrx/store';

export enum ContractsActionTypes {
  LoadContracts = '[Contracts] Load Contracts',
  LoadContractsSuccess = '[Contracts] Load Contracts Success',
  LoadContractsFailure = '[Contracts] Load Contracts Failure',
  CreateContract = '[Contracts] Create Contract',
  CreateContractSuccess = '[Contracts] Create Contract Success',
  CreateContractFailure = '[Contracts] Create Contract Failure',
  OpenPanel = '[Contracts] Open Panel',
  ClosePanel = '[Contracts] Close Panel'
}

export const loadContracts = createAction(ContractsActionTypes.LoadContracts);

export const loadContractsSuccess = createAction(
  ContractsActionTypes.LoadContractsSuccess,
  props<{ payload: Contract[] }>()
);

export const loadContractsFailure = createAction(ContractsActionTypes.LoadContractsFailure);

export const createContract = createAction(
  ContractsActionTypes.CreateContract,
  props<{ payload: Contract }>()
);

export const createContractSuccess = createAction(
  ContractsActionTypes.CreateContractSuccess,
  props<{ payload: Contract }>()
);

export const createContractFailure = createAction(ContractsActionTypes.CreateContractFailure);

export const openPanel = createAction(ContractsActionTypes.OpenPanel);
export const closePanel = createAction(ContractsActionTypes.ClosePanel);



