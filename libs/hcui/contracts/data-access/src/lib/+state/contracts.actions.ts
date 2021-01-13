import { createAction, props } from '@ngrx/store';
import { Contract } from '../models/contract';

export enum ContractsActionTypes {
  LoadContracts = '[Contracts] Load Contracts',
  LoadContractsSuccess = '[Contracts] Load Contracts Success',
  ContractsError = '[Contracts] Error'
}

export const loadContracts = createAction(ContractsActionTypes.LoadContracts);

export const loadContractsSuccess = createAction(
  ContractsActionTypes.LoadContractsSuccess,
  props<{ payload: Contract[] }>()
);

export const contractsError = createAction(ContractsActionTypes.ContractsError);
