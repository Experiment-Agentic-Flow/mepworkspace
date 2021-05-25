import { Contract, ContractStatus, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { createAction, props } from '@ngrx/store';
import { ContractsActionTypes } from './contracts.actions';
import { contractsReducer, ContractsState } from './contracts.reducer';
import * as ContractsActions from './contracts.actions';
import { Currency } from '@hcworkspace/utils-common';

describe('Contracts Reducer', () => {
  let initialState: ContractsState;

  beforeEach(() => {
    initialState = {
      contracts: [],
      contractsLoaded: false,
      isBusy: false,
      isPanelOpen: false,
      selectedContractId: undefined,
    };
  });

  it('LoadContractsSuccess - should load successfully the contracts', () => {
    const dummyContracts: Contract[] = [
      {
        id: '1',
        contractId: 'contract 1',
        name: 'test 1',
        description: 'description 1',
        createdDate: new Date('02/01/2021'),
        status: ContractStatus.InProgress,
        currency: Currency.USD,
        industry: DiscriminatorIndustry.Electrical,
      },
      {
        id: '2',
        contractId: 'contract 2',
        name: 'test 2',
        description: 'description 2',
        createdDate: new Date('02/03/2021'),
        status: ContractStatus.Complete,
        currency: Currency.GBP,
        industry: DiscriminatorIndustry.Mechanical,
      },
    ];
    const loadContractsSuccessAction = createAction(
      ContractsActionTypes.LoadContractsSuccess,
      props<{ payload: Contract[] }>()
    );

    const newState = contractsReducer(initialState, loadContractsSuccessAction({ payload: dummyContracts }));

    expect(newState).toEqual({
      ...initialState,
      contracts: dummyContracts,
      contractsLoaded: true,
    });
  });

  it('LoadContractsFailure - should fail the load of contracts', () => {
    const loadContractsFailureAction = createAction(ContractsActionTypes.LoadContractsFailure);

    const newState = contractsReducer(initialState, loadContractsFailureAction());
    expect(newState).toEqual({ ...initialState, contractsLoaded: false });
  });

  it('SaveContract - should update status to busy and panel status to open', () => {
    const createContractAction = createAction(ContractsActionTypes.CreateContract);

    const newState = contractsReducer(initialState, createContractAction);

    expect(newState).toEqual({ ...initialState, isBusy: true });
  });

  it('SaveContractSuccess - should update Contracts list when the Contract has been successfully created', () => {
    initialState.isBusy = true;
    const contract: Contract = {
      id: 'id',
      contractId: 'contract 1',
      name: 'test',
      description: 'test',
      status: ContractStatus.InProgress,
      createdDate: undefined,
      currency: Currency.USD,
      industry: DiscriminatorIndustry.Electrical,
    };
    const createContractSuccessAction = createAction(
      ContractsActionTypes.CreateContractSuccess,
      props<{ payload: Contract }>()
    );
    const updatedContractsList = [...initialState.contracts, contract];

    const newState = contractsReducer(initialState, createContractSuccessAction({ payload: contract }));

    expect(newState).toEqual({
      ...initialState,
      contracts: updatedContractsList,
      isBusy: false,
      isPanelOpen: false,
    });
  });

  it('SaveContractFailure - should put the busy status on false', () => {
    initialState.isBusy = true;
    const createContractFailureAction = createAction(ContractsActionTypes.CreateContractFailure);

    const newState = contractsReducer(initialState, createContractFailureAction);

    expect(newState).toEqual({ ...initialState, isBusy: false, isPanelOpen: true });
  });

  it('SaveContractFailure - should update panel status to open', () => {
    const createContactFailureAction = createAction(ContractsActionTypes.CreateContractFailure);

    const newState = contractsReducer(initialState, createContactFailureAction);

    expect(newState).toEqual({ ...initialState, isBusy: false, isPanelOpen: true });
  });

  it('OpenPanel - should put the panel status on true', () => {
    initialState.isPanelOpen = false;
    const openPanelAction = createAction(ContractsActionTypes.OpenPanel);

    const newState = contractsReducer(initialState, openPanelAction);

    expect(newState).toEqual({ ...initialState, isPanelOpen: true });
  });

  it('ClosePanel - should put the panel status on false', () => {
    initialState.isPanelOpen = true;
    const closePanelAction = createAction(ContractsActionTypes.ClosePanel);

    const newState = contractsReducer(initialState, closePanelAction);

    expect(newState).toEqual({ ...initialState, isPanelOpen: false });
  });

  describe('CreateContractSuccess', () => {
    it('should include newly created contract to list of contracts', () => {
      const contracts: Contract[] = [
        {
          id: '1',
          contractId: 'Contract 1',
          description: 'Description 1',
          name: 'Name 1',
          createdDate: new Date(),
          status: ContractStatus.InProgress,
          currency: Currency.USD,
          industry: DiscriminatorIndustry.Electrical,
        },
        {
          id: '2',
          contractId: 'Contract 2',
          description: 'Description 2',
          name: 'Name 2',
          createdDate: new Date(),
          status: ContractStatus.Complete,
          currency: Currency.GBP,
          industry: DiscriminatorIndustry.Mechanical,
        },
      ];
      const contractsState: ContractsState = {
        contracts,
        contractsLoaded: true,
        isBusy: true,
        isPanelOpen: true,
      };
      const newContract: Contract = {
        id: '3',
        contractId: 'Contract 3',
        description: 'Description 3',
        name: 'Name 3',
        createdDate: new Date(),
        status: ContractStatus.OnHold,
        currency: Currency.CHF,
        industry: DiscriminatorIndustry.Mechanical,
      };

      const result = contractsReducer(contractsState, ContractsActions.createContractSuccess({ payload: newContract }));

      expect(result.contracts).toEqual([...contracts, newContract]);
    });
  });

  it('SelectContract - should set the selectedId in the state', () => {
    const selectContractAction = createAction(ContractsActionTypes.SelectContract, props<{ payload: '01' }>());

    const newState = contractsReducer(initialState, selectContractAction({ payload: '01' }));

    expect(newState).toEqual({ ...initialState, selectedContractId: '01' });
  });

  it('Should clear selected Contract while contracts loading', () => {
    const loadContractsAction = createAction(ContractsActionTypes.LoadContracts);
    const state = { ...initialState, selectedContractId: '01' };

    const newState = contractsReducer(state, loadContractsAction());
    expect(newState.selectedContractId).toBeUndefined();
  });
});
