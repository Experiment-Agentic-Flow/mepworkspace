import { createAction, props } from '@ngrx/store';
import { Contract } from '../models/contract';
import { ContractStatus } from '../models/contract-status';
import { ContractsActionTypes } from './contracts.actions';
import { contractsReducer, ContractsState } from './contracts.reducer';

describe('Contracts Reducer', () => {
  let initialState: ContractsState;

  beforeEach(() => {
    initialState = {
      contracts: [],
      contractsLoaded: false
    };
  });

  it('LoadContractsSuccess - should load successfully the contracts', () => {
    const dummyContracts: Contract[] = [
      {
        id: '1',
        name: 'test 1',
        description: 'description 1',
        creationDate: new Date('02/01/2021'),
        status: ContractStatus.InProgress
      },
      {
        id: '2',
        name: 'test 2',
        description: 'description 2',
        creationDate: new Date('02/03/2021'),
        status: ContractStatus.Done
      }
    ];
    const loadContractsSuccessAction = createAction(
      ContractsActionTypes.LoadContractsSuccess,
      props<{ payload: Contract[] }>()
    );

    const newState = contractsReducer(initialState, loadContractsSuccessAction({ payload: dummyContracts }));

    expect(newState).toEqual({ ...initialState, contracts: dummyContracts, contractsLoaded: true });
  });

  it('LoadContractsFailure - should fail the load of contracts', () => {
    const loadContractsFailureAction = createAction(ContractsActionTypes.LoadContractsFailure);

    const newState = contractsReducer(initialState, loadContractsFailureAction());
    expect(newState).toEqual({ ...initialState, contractsLoaded: false });
  });
});
