import { Contract, ContractStatus, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { Currency } from '@hcworkspace/utils-common';
import { contractsQuery } from './contracts.selectors';

describe('Contracts Selectors', () => {
  let storeState: any = null;
  beforeEach(() => {
    storeState = {
      contracts: {
        contracts: [],
        contractsLoaded: false,
        isBusy: false,
        isPanelOpen: false,
        selectedId: undefined,
      },
    };
  });

  it('getContracts() should return the current loaded contracts', () => {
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
    storeState.contracts.contracts = dummyContracts;
    const result = contractsQuery.getContracts(storeState);
    expect(result).toEqual(dummyContracts);
  });

  it('getLoadedContractsStatus should return the current loaded contracts status', () => {
    storeState.contracts.contractsLoaded = true;
    const result = contractsQuery.getLoadedContractsStatus(storeState);
    expect(result).toEqual(true);
  });

  it('getStatus should return the current operation status', () => {
    storeState.contracts.isBusy = true;
    const result = contractsQuery.getStatus(storeState);
    expect(result).toEqual(true);
  });

  it('getStatusPanel should return the current panel status', () => {
    storeState.contracts.isPanelOpen = true;
    const result = contractsQuery.getStatusPanel(storeState);
    expect(result).toEqual(true);
  });
  it('getSelectedId() should return the current selected contract', () => {
    storeState.contracts.selectedContractId = '01';
    const result = contractsQuery.getSelectedContractId(storeState);
    expect(result).toEqual('01');
  });
});
