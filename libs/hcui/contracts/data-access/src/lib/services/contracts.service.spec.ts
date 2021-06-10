import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ContractsDataAccessConfig } from '../config/contracts.config';
import { ContractsService } from './contracts.service';
import { Contract, ContractStatus, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { Currency } from '@hcworkspace/utils-common';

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
          currency: Currency.USD,
          industry: DiscriminatorIndustry.Electrical,
        },
        {
          id: '222',
          contractId: 'contract 2',
          description: 'test description 2',
          name: 'test name 2',
          createdDate: null,
          status: ContractStatus.Complete,
          currency: Currency.GBP,
          industry: DiscriminatorIndustry.Mechanical,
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
        currency: Currency.USD,
        industry: DiscriminatorIndustry.Electrical,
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
