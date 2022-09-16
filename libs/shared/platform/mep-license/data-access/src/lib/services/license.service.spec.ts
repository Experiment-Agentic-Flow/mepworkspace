import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { inject, TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { of, throwError } from 'rxjs';

import { Customer, License, LicenseType, TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';

import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { MepLicenseConfig } from '../config/mep-license.config';
import { LicenseService } from './license.service';

describe('LicenseService', () => {
  const configStub: MepLicenseConfig = <any>{
    get licenseURI() {
      return '';
    },
    get features() {
      return [{ coreFeature: 'TEST-CORE-FEATURE', licenseType: LicenseType.EmsNamed }];
    },
  };
  const logsFacadeStub: LogsFacade = <any>{
    get allLogs$() {
      return;
    },
    loadUserLogs() {},
    saveLog(op, msg) {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
        LicenseService,
        {
          provide: MepLicenseConfig,
          useFactory: () => configStub,
        },
        { provide: LogsFacade, useFactory: () => logsFacadeStub },
      ],
    });
  });

  it('should be created', inject([LicenseService], (service: LicenseService) => {
    expect(service).toBeTruthy();
  }));

  describe('getCustomers', () => {
    it('should get customers by giving core feature and license type', () => {
      const service: LicenseService = TestBed.inject(LicenseService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const feature = { coreFeature: 'TEST-CORE-FEATURE', licenseType: LicenseType.EmsNamed };
      service.getCustomerData(feature).subscribe();

      const testRequest = httpTestingController.expectOne(
        configStub.licenseURI +
          `/account?feature=${configStub.features[0].coreFeature}&licenseType=${configStub.features[0].licenseType}`
      );
      expect(testRequest.request.method).toEqual('GET');

      expect(testRequest.request.url).toEqual(
        configStub.licenseURI +
          `/account?feature=${configStub.features[0].coreFeature}&licenseType=${configStub.features[0].licenseType}`
      );
    });
    it('should return list of customers', () => {
      const service: LicenseService = TestBed.inject(LicenseService);
      const customers = [
        { id: 123, name: 'test', accountId: 'test', feature: 'FEA-MEP-CORE' },
        { id: 124, name: 'test-1', accountId: 'test-1', feature: 'FEA-MEP-POOL' },
      ];

      const spy = spyOn(service as any, 'getCustomerData').and.returnValue(of(customers));

      spyOn(service as any, 'getCustomers').and.callThrough();
      service.getCustomers().subscribe((data) => {
        expect(data.length).toEqual(2);
      });
    });

    it('should return empty list of customers, when there is no license', () => {
      const service: LicenseService = TestBed.inject(LicenseService);
      const customers = [
        { id: 123, name: 'test', accountId: 'test' },
        { id: 124, name: 'test-1', accountId: 'test-1' },
      ];

      let spy = spyOn(service as any, 'getCustomerData').and.returnValue(throwError('error'));

      spyOn(service as any, 'getCustomers').and.callThrough();
      service.getCustomers().subscribe((data) => {
        expect(data.length).toEqual(0);
      });
    });
  });

  describe('saveCustomer', () => {
    it('should save customer', () => {
      const service: LicenseService = TestBed.inject(LicenseService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const license: License = {
        licenseType: LicenseType.EmsNamed,
        customerId: 'CUSTOMER-1',
        feature: 'TEST-CORE-FEATURE',
        userId: '',
        email: '',
      };

      service.checkoutLicense(license).subscribe();

      const testRequest = httpTestingController.expectOne(configStub.licenseURI + `/license`);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(configStub.licenseURI + `/license`);
      expect(testRequest.request.body).toEqual(license);
    });
  });

  describe('renewLicense', () => {
    it('should renew license', () => {
      const service: LicenseService = TestBed.inject(LicenseService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const licenseId = 'test';

      service.renewLicense(licenseId).subscribe();

      const testRequest = httpTestingController.expectOne(configStub.licenseURI + `/license/renew`);
      expect(testRequest.request.method).toEqual('PUT');
      expect(testRequest.request.url).toEqual(configStub.licenseURI + `/license/renew`);
      expect(testRequest.request.body).toEqual({ licenseId });
    });
  });

  describe('deleteLicense', () => {
    it('should delete license', () => {
      const service: LicenseService = TestBed.inject(LicenseService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const licenseId = 'test';

      service.deleteLicense(licenseId).subscribe();

      const testRequest = httpTestingController.expectOne(configStub.licenseURI + `/license/` + licenseId);
      expect(testRequest.request.method).toEqual('DELETE');
      expect(testRequest.request.url).toEqual(configStub.licenseURI + `/license/` + licenseId);
    });
  });

  it('mapCustomerResponseToCustomerModel should map corectly to the model', () => {
    const service: LicenseService = TestBed.inject(LicenseService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const coreFeature: any = { coreFeature: 'feature' };
    const customerResponse: any = {
      id: '123456',
      name: 'test',
      ebsAccountNumber: '',
      licenseType: LicenseType.EmsNamed,
      sku: 'ems',
    };
    const expectedCustomer: Customer = {
      accountId: '123456',
      accountName: 'test',
      ebsAccountNumber: '',
      licenseType: LicenseType.EmsNamed,
      sku: 'ems',
      feature: 'feature',
      expiration: null,
      uuid: null,
    };

    const result = service.mapCustomerResponseToCustomerModel(customerResponse, coreFeature);

    expect(result).toEqual(expectedCustomer);
  });

  it('mapLicenseToTrimbleLicenseV3 should map corectly to the model', () => {
    const service: LicenseService = TestBed.inject(LicenseService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const responseLicense: any = {
      id: 'test',
      accountName: 'test',
      features: [],
      accountId: 'test',
      Uuid: 'test',
      mepLicenseExpiry: new Date(),
      productSku: '',
    };
    const testLicense: TrimbleLicense = {
      id: 'test',
      accountName: 'test',
      features: [],
      accountId: 'test',
      uuid: 'test',
      expires: new Date(),
      productSku: '',
    };

    const result = service.mapLicenseToTrimbleLicenseV3(responseLicense);

    expect(result).toEqual(testLicense);
  });
});
