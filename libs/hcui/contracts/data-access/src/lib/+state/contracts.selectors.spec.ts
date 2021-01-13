import { Contract } from '../models/contract';
import { ContractStatus } from '../models/contract-status';
import { contractsQuery } from './contracts.selectors';

describe('Contracts Selectors', () => {
  let storeState: any = null;
  beforeEach(() => {
    storeState = {
      contracts: {
        contracts: [],
        contractsLoaded: false
      }
    };
  });

  it('getContracts() should return the current loaded contracts', () => {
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
    storeState.contracts.contracts = dummyContracts;
    const result = contractsQuery.getContracts(storeState);
    expect(result).toEqual(dummyContracts);
  });

  it('getLoadedContractsStatus should return the current loaded contracts status', () => {
    storeState.contracts.contractsLoaded = true;
    const result = contractsQuery.getLoadedContractsStatus(storeState);
    expect(result).toEqual(true);
  });
});
