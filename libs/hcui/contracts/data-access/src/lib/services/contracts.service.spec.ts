import { getTestBed, TestBed } from '@angular/core/testing';
import { Contract } from '../models/contract';
import { ContractStatus } from '../models/contract-status';
import { ContractsService } from './contracts.service';

describe('ContactsService', () => {
  let injector: TestBed;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ContractsService]
    });
    injector = getTestBed();
  });

  describe('get contracts', () => {
    it('should return an Observable<Contract[]>', () => {
      const dummyContracts: Contract[] = [
        {
          id: '1',
          name: 'Test1',
          description:
            'Description for Test1. Description for Test1. Description for Test1. Description for Test1. Description for Test1. Description for Test1. Description for Test1. Description for Test1. Description for Test1. Description for Test1. Description for Test1. Description for Test1. Description for Test1. Description for Test1.',
          creationDate: new Date('01.02.2020'),
          status: ContractStatus.InProgress
        },
        {
          id: '2',
          name: 'Test2',
          description: 'Description for Test2.',
          creationDate: new Date('03.02.2021'),
          status: ContractStatus.Done
        },
        {
          id: '3',
          name: 'Test3',
          description: 'Description for Test3.',
          creationDate: new Date('03.02.2020'),
          status: ContractStatus.DoneArchived
        }
      ];

      const contractsService: ContractsService = TestBed.inject(ContractsService);

      let emits = [];
      contractsService.getContracts().subscribe(data => {
        emits = data;
      });

      expect(emits.length).toBe(3);
      expect(emits).toEqual(dummyContracts);
    });
  });
});
