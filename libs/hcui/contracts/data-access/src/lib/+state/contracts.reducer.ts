import { Action, createReducer, on } from '@ngrx/store';
import { Contract } from '../models/contract';
import * as ContractsActions from './contracts.actions';

export const CONTRACTS_FEATURE_KEY = 'contracts';

export interface ContractsState {
  contracts: Contract[];
  loadedContractsStatus: boolean;
}

export const initialContractsState: ContractsState = {
  contracts: [],
  loadedContractsStatus: false
};

export interface ContractsPartialState {
  readonly [CONTRACTS_FEATURE_KEY]: ContractsState;
}

const reducer = createReducer(
  initialContractsState,
  on(ContractsActions.loadContractsSuccess, (state, action) => ({
    ...state,
    contracts: action.payload,
    loadedContractsStatus: true
  })),
  on(ContractsActions.loadContractsFailure, (state, action) => ({
    ...state,
    loadedContractsStatus: false
  }))
);

export function contractsReducer(state: ContractsState | undefined, action: Action) {
  return reducer(state, action);
}
