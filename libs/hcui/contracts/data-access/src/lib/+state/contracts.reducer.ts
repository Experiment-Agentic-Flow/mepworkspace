import { Contract } from '@hcworkspace/data-models/estimate-models';
import { Action, createReducer, on } from '@ngrx/store';
import * as ContractsActions from './contracts.actions';
import { id } from '../../../../../../teklamep/shared/data-access-msds/src/lib/services/msds.attributes';

export const CONTRACTS_FEATURE_KEY = 'contracts';

export interface ContractsState {
  contracts: Contract[];
  contractsLoaded: boolean;
  isBusy: boolean;
  isPanelOpen: boolean;
  selectedId?: string; // which contract record has been selected
}

export const initialContractsState: ContractsState = {
  contracts: [],
  contractsLoaded: false,
  isBusy: false,
  isPanelOpen: false,
  selectedId: undefined,
};

export interface ContractsPartialState {
  readonly [CONTRACTS_FEATURE_KEY]: ContractsState;
}

const reducer = createReducer(
  initialContractsState,
  on(ContractsActions.loadContractsSuccess, (state, action) => ({
    ...state,
    contracts: action.payload,
    contractsLoaded: true,
  })),
  on(ContractsActions.loadContractsFailure, (state, action) => ({
    ...state,
    contractsLoaded: false,
  })),
  on(ContractsActions.createContract, (state) => ({
    ...state,
    isBusy: true,
  })),
  on(ContractsActions.createContractSuccess, (state, action) => {
    let updatedContracts = [...state.contracts, action.payload];
    return {
      ...state,
      contracts: updatedContracts,
      isBusy: false,
      isPanelOpen: false,
    };
  }),
  on(ContractsActions.createContractFailure, (state) => ({
    ...state,
    isBusy: false,
    isPanelOpen: true,
  })),
  on(ContractsActions.openPanel, (state) => ({
    ...state,
    isPanelOpen: true,
  })),
  on(ContractsActions.closePanel, (state) => ({
    ...state,
    isPanelOpen: false,
  })),
  on(ContractsActions.selectContract, (state, action) => ({
    ...state,
    selectedId: action.payload,
  }))
);

export function contractsReducer(state: ContractsState | undefined, action: Action) {
  return reducer(state, action);
}
