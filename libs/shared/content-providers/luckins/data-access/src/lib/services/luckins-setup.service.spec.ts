import { TestBed } from '@angular/core/testing';
import { LuckinsDataAccessConfig } from '../config/luckins-data-access.config';
import { LuckinsSetupService } from './luckins-setup.service';
import { LuckinsHttpClientService } from '../http-client/luckins-http-client.service';
import { of } from 'rxjs';
import { LogsFacade } from '@hcworkspace/logger';

describe('LuckinsSetupService', () => {
  beforeEach(() => {
    const configFake: LuckinsDataAccessConfig = <any>{};
    const luckinsHttpFake: LuckinsHttpClientService = <any>{};
    const logsFacadeFake: LogsFacade = <any>{}

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        LuckinsSetupService,
        { provide: LuckinsDataAccessConfig, useFactory: () => configFake },
        { provide: LuckinsHttpClientService, useFactory: () => luckinsHttpFake },
        { provide: LogsFacade, useFactory: () => logsFacadeFake },
      ]
    })
  });

  describe('createCustomer', () => {
    it('should create a new Luckins company returning the id of the created customer', () => {
      const subject: LuckinsSetupService = TestBed.get(LuckinsSetupService);
      const config = TestBed.get(LuckinsDataAccessConfig) as LuckinsDataAccessConfig;
      config.luckinsURI = 'https://dev-luckinsserviceTest';

      const luckinsHttpMock = TestBed.get(LuckinsHttpClientService) as LuckinsHttpClientService
      luckinsHttpMock.post = jasmine.createSpy('post')
        .withArgs('https://dev-luckinsserviceTest' + '/luckins/customer',  '"customer-name"', { responseType: 'text' }).and
        .returnValue(of('new-customer-id'))

      let createdCustomerId;
      subject.createCustomer('customer-name').subscribe(id => createdCustomerId = id);
      expect(createdCustomerId).toEqual('new-customer-id');
    });
  });

  describe('createContractManagementDb', () => {
    it('should create of a contract management database returning the success status of creation', () => {
      
      const config = TestBed.get(LuckinsDataAccessConfig) as LuckinsDataAccessConfig;
      config.contractManagementURI = 'https://dev-contractManagementTest';

      const luckinsHttpMock = TestBed.get(LuckinsHttpClientService) as LuckinsHttpClientService
      luckinsHttpMock.post = jasmine.createSpy('post').withArgs('https://dev-contractManagementTest' + '/createdatabase',  null).and.returnValue(of(true))

      const subject: LuckinsSetupService = TestBed.get(LuckinsSetupService);

      let isContractEnabled: boolean;
      subject.createContractManagementDb().subscribe(isEnabled => (isContractEnabled = isEnabled));

      expect(isContractEnabled).toBeTruthy();
    });
  });
});
