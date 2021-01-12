import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ContractsState, CONTRACTS_FEATURE_KEY } from './contracts.reducer';

const getContractsState = createFeatureSelector<ContractsState>(CONTRACTS_FEATURE_KEY);
const getContracts = createSelector(
  getContractsState,
  state => state.contracts
);
const getLoadedContractsStatus = createSelector(
  getContractsState,
  state => state.loadedContractsStatus
);

export const contractsQuery = {
  getContracts,
  getLoadedContractsStatus
};
