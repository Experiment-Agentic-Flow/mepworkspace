import { getTestBed, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ContractsDataAccessConfig } from '../config/contracts.config';
import { Contract } from '../models/contract';
import { ContractStatus } from '../models/contract-status';
import { ContractsService } from './contracts.service';

describe('ContactsService', () => {
  const uri = 'http://contractsUri';
  const config: ContractsDataAccessConfig = <any>{};

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ContractsService, { provide: ContractsDataAccessConfig, useFactory: () => config }],
    });
    config.contractsURI = uri;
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
          status: ContractStatus.InProgress,
        },
        {
          id: '2',
          name: 'Test2',
          description: 'Description for Test2.',
          creationDate: new Date('03.02.2021'),
          status: ContractStatus.Done,
        },
        {
          id: '3',
          name: 'Test3',
          description: 'Description for Test3.',
          creationDate: new Date('03.02.2020'),
          status: ContractStatus.DoneArchived,
        },
      ];

      const contractsService: ContractsService = TestBed.inject(ContractsService);

      let emits = [];
      contractsService.getContracts().subscribe((data) => {
        emits = data;
      });

      expect(emits.length).toBe(3);
      expect(emits).toEqual(dummyContracts);
    });
  });

  describe('create contract', () => {
    it('should return an Observable<Contract>', () => {
      const contract: Contract = {
        id: '111',
        description: 'test description',
        name: 'test name',
        creationDate: null,
        status: null
      };
      const contractsService: ContractsService = TestBed.inject(ContractsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let returnedContract;
      contractsService.createContract(contract).subscribe((data) => (returnedContract = data));

      const createContract = httpTestingController.expectOne(`${uri}/contracts`);
      createContract.flush(contract);
      expect(returnedContract).toEqual(contract);
      httpTestingController.verify();
    });
  });

  describe('contractExists', () => {
    it('should check contract Id exists', () => {
      const config: ContractsDataAccessConfig = TestBed.inject(ContractsDataAccessConfig);
      config.contractsURI = 'http://estimate-line-item/contract.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(ContractsService);
      const contractId = 'contract-id';

      let data = null;
      subject.contractExists(contractId).subscribe((contractExists) => (data = contractExists));

      const expectedUrl = config.contractsURI + '/contracts/contractExists?contractId=' + contractId;
      const testRequest = httpTestingController.expectOne(expectedUrl);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrl);

      testRequest.flush('true');
      expect(data).toBeTruthy();
    });
  });
});
