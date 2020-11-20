import { TestBed } from '@angular/core/testing';
import { LuckinsSetupService } from './luckins-setup.service';
import { of } from 'rxjs';
import { using } from 'jasmine-test-cases';
import { LogsFacade } from '@hcworkspace/logger';
import { LuckinsHttpClientService } from '@hcworkspace/shared/content-providers/luckins/data-access';
import { LuckinsConfig } from '../config/luckins.config';
import { Region } from '@hcworkspace/data-models/estimate-models';

describe('LuckinsSetupService', () => {
  beforeEach(() => {
    const configFake: LuckinsConfig = <any>{};
    const luckinsHttpFake: LuckinsHttpClientService = <any>{};
    const logsFacadeFake: LogsFacade = <any>{}

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        LuckinsSetupService,
        { provide: LuckinsConfig, useFactory: () => configFake },
        { provide: LuckinsHttpClientService, useFactory: () => luckinsHttpFake },
        { provide: LogsFacade, useFactory: () => logsFacadeFake },
      ]
    })
  });

  describe('createCustomer', () => {
    it('should create a new Luckins company with the specified name', () => {
      const luckinsHttpMock = TestBed.inject(LuckinsHttpClientService) as LuckinsHttpClientService
      luckinsHttpMock.post = jasmine.createSpy('post');

      const subject: LuckinsSetupService = TestBed.inject(LuckinsSetupService);
      subject.createCustomer('customer-name', <any>'');

      expect(luckinsHttpMock.post).toHaveBeenCalledWith(
        jasmine.any(String),
        JSON.stringify({ customerName: 'customer-name', customerRegion: "" }),
        jasmine.any(Object)
      );
    });

    it('should create a new Luckins company for the specified region', () => {
      const luckinsHttpMock = TestBed.inject(LuckinsHttpClientService) as LuckinsHttpClientService
      luckinsHttpMock.post = jasmine.createSpy('post');

      const subject: LuckinsSetupService = TestBed.inject(LuckinsSetupService);
      subject.createCustomer('', 'UK');

      expect(luckinsHttpMock.post).toHaveBeenCalledWith(
        jasmine.any(String),
        JSON.stringify({ customerName: '', customerRegion: "UK" }),
        jasmine.any(Object)
      );
    });

    it('should return the id of the created customer', () => {
      const subject: LuckinsSetupService = TestBed.inject(LuckinsSetupService);
      const config = TestBed.inject(LuckinsConfig) as LuckinsConfig;
      config.luckinsURIv2 = 'https://dev-luckinsserviceTest';

      const luckinsHttpMock = TestBed.inject(LuckinsHttpClientService) as LuckinsHttpClientService
      luckinsHttpMock.post = jasmine.createSpy('post')
        .withArgs(
          'https://dev-luckinsserviceTest' + '/luckins/customer',
          JSON.stringify({ customerName: 'customer-name', customerRegion: 'UK' }),
          { responseType: 'text' }
        )
        .and.returnValue(of('new-customer-id'))

      let createdCustomerId;
      subject.createCustomer('customer-name', 'UK').subscribe(id => createdCustomerId = id);
      expect(createdCustomerId).toEqual('new-customer-id');
    });
  });

  describe('createContractManagementDb', () => {
    it('should create of a contract management database with GB region instead of UK and returning the success status of creation', () => {

      const config = TestBed.inject(LuckinsConfig) as LuckinsConfig;
      config.contractManagementURI = 'https://dev-contractManagementTest';

      const luckinsHttpMock = TestBed.inject(LuckinsHttpClientService) as LuckinsHttpClientService
      luckinsHttpMock.post = jasmine.createSpy('post').withArgs('https://dev-contractManagementTest' + '/createdatabase', JSON.stringify({ name: 'customer-name', format: 'GB' })).and.returnValue(of(true))

      const subject: LuckinsSetupService = TestBed.inject(LuckinsSetupService);

      let isContractEnabled: boolean;
      subject.createContractManagementDb('customer-name','UK').subscribe(isEnabled => (isContractEnabled = isEnabled));

      expect(isContractEnabled).toBeTruthy();
    });

    using
    .cases('CH', 'US', 'CA')
    .it('should create of a contract management database with exact region and returning the success status of creation', (region:Region) => {

      const config = TestBed.inject(LuckinsConfig) as LuckinsConfig;
      config.contractManagementURI = 'https://dev-contractManagementTest';

      const luckinsHttpMock = TestBed.inject(LuckinsHttpClientService) as LuckinsHttpClientService
      luckinsHttpMock.post = jasmine.createSpy('post').withArgs('https://dev-contractManagementTest' + '/createdatabase', JSON.stringify({ name: 'customer-name', format: region })).and.returnValue(of(true))

      const subject: LuckinsSetupService = TestBed.inject(LuckinsSetupService);

      let isContractEnabled: boolean;
      subject.createContractManagementDb('customer-name', region).subscribe(isEnabled => (isContractEnabled = isEnabled));

      expect(isContractEnabled).toBeTruthy();
    });
  });
});
