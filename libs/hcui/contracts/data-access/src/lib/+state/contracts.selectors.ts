import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ContractsState, CONTRACTS_FEATURE_KEY } from './contracts.reducer';

const getContractsState = createFeatureSelector<ContractsState>(CONTRACTS_FEATURE_KEY);
const getContracts = createSelector(getContractsState, (state) => state.contracts);
const getLoadedContractsStatus = createSelector(getContractsState, (state) => state.contractsLoaded);
const getStatus = createSelector(getContractsState, (state) => state.isBusy);
const getStatusPanel = createSelector(getContractsState, (state) => state.isPanelOpen);
const getSelectedContractId = createSelector(getContractsState, (state) => state.selectedContractId);
export const contractsQuery = {
  getContracts,
  getLoadedContractsStatus,
  getStatusPanel,
  getStatus,
  getSelectedContractId,
};
