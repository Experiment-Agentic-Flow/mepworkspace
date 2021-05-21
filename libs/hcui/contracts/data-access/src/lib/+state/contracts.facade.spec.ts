import { TestBed } from '@angular/core/testing';
import { ContractsFacade } from './contracts.facade';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import { ContractsPartialState, ContractsState } from './contracts.reducer';
import { contractsQuery } from './contracts.selectors';
import { EMPTY, of } from 'rxjs';
import * as ContractsActions from './contracts.actions';
import { Contract, ContractStatus } from '@hcworkspace/data-models/estimate-models';

describe('ContractsFacade', () => {
  const initialState: ContractsState = {
    contracts: [],
    contractsLoaded: false,
    isBusy: false,
    isPanelOpen: false,
  };

  let store: MockStore<ContractsPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        ContractsFacade,
        provideMockStore({
          initialState,
        }),
      ],
    });
    store = TestBed.inject(Store) as MockStore<ContractsPartialState>;
  });

  it('contracts$ should return the contracts loaded', () => {
    const dummyContracts: Contract[] = [
      {
        id: '1',
        contractId: 'contract 1',
        name: 'test 1',
        description: 'description 1',
        createdDate: new Date('02/01/2021'),
        status: ContractStatus.InProgress,
      },
      {
        id: '2',
        contractId: 'contract 2',
        name: 'test 2',
        description: 'description 2',
        createdDate: new Date('02/03/2021'),
        status: ContractStatus.Complete,
      },
    ];
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === contractsQuery.getContracts) {
        return of(dummyContracts);
      }
      return EMPTY;
    });
    const facade = new ContractsFacade(store);
    let contracts = [];
    facade.contracts$.subscribe((receivedContracts) => (contracts = receivedContracts));
    expect(contracts).toEqual(dummyContracts);
  });

  it('loadedContracts$ should return true if contracts are loaded', () => {
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === contractsQuery.getLoadedContractsStatus) {
        return of(true);
      }
      return EMPTY;
    });
    const facade = new ContractsFacade(store);
    let loadedContractsStatus;
    facade.loadedContractsStatus$.subscribe(
      (receivedLoadedContractsStatus) => (loadedContractsStatus = receivedLoadedContractsStatus)
    );
    expect(loadedContractsStatus).toEqual(true);
  });

  it('loadedContracts$ should return false if contracts are not loaded', () => {
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === contractsQuery.getLoadedContractsStatus) {
        return of(false);
      }
      return EMPTY;
    });
    const facade = new ContractsFacade(store);
    let loadedContractsStatus;
    facade.loadedContractsStatus$.subscribe(
      (receivedLoadedContractsStatus) => (loadedContractsStatus = receivedLoadedContractsStatus)
    );
    expect(loadedContractsStatus).toEqual(false);
  });

  it('loadContracts should dispatch a LoadContracts action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    const facade = new ContractsFacade(store);

    facade.loadContracts();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(ContractsActions.loadContracts());
  });

  it('createContract$ should dispatch a create contract action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const facade = new ContractsFacade(store);
    const contract: Contract = {
      id: '01',
      contractId: 'contract 1',
      description: 'test description',
      name: 'test name',
      createdDate: null,
      status: null,
    };

    facade.createContract(contract);
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(ContractsActions.createContract({ payload: contract }));
  });

  it('openPanel() shoud dispatch a open panel action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const facade = new ContractsFacade(store);

    facade.openPanel();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(ContractsActions.openPanel());
  });

  it('closePanel() shoud dispatch a close panel action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const facade = new ContractsFacade(store);

    facade.closePanel();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(ContractsActions.closePanel());
  });

  it('selectContract should dispatch a SelectContract action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    const facade = new ContractsFacade(store);
    facade.selectContract('001');
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(ContractsActions.selectContract({ payload: '001' }));
  });
});
