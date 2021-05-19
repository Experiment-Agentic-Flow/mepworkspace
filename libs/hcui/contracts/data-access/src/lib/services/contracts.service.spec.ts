import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ContractsDataAccessConfig } from '../config/contracts.config';
import { ContractsService } from './contracts.service';
import { Contract, ContractStatus } from '@hcworkspace/data-models/estimate-models';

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

  describe('Load Contract', () => {
    it('should load contract', () => {
      const contracts: Contract[] = [
        {
          id: '111',
          contractId: 'contract 1',
          description: 'test description 1',
          name: 'test name 1',
          createdDate: null,
          status: ContractStatus.InProgress,
        },
        {
          id: '222',
          contractId: 'contract 2',
          description: 'test description 2',
          name: 'test name 2',
          createdDate: null,
          status: ContractStatus.Complete,
        },
      ];
      const contractsService: ContractsService = TestBed.inject(ContractsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let returnedContracts;
      contractsService.getContracts().subscribe((data) => (returnedContracts = data));

      const createContract = httpTestingController.expectOne(`${uri}/contracts`);
      createContract.flush(contracts);
      expect(returnedContracts).toEqual(contracts);
      httpTestingController.verify();
    });
  });

  describe('Create Contract', () => {
    it('should create contract', () => {
      const contract: Contract = {
        id: '111',
        contractId: 'contract 1',
        description: 'test description',
        name: 'test name',
        createdDate: null,
        status: null,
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
});
