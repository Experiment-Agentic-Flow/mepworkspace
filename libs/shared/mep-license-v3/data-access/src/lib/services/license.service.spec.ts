import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { inject, TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';

import { License, LicenseType } from '@hcworkspace/shared/mep-license-v3/model';

import { MepLicenseConfig } from '../config/mep-license.config';
import { LicenseService } from './license.service';

describe('LicenseService', () => {
  const configStub: MepLicenseConfig = <any>{
    get licenseURI() {
      return '';
    },
    get features(){
      return  [{coreFeature:'TEST-CORE-FEATURE', licenseType : LicenseType.EmsNamed}]
    }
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
    
      const feature = {coreFeature:'TEST-CORE-FEATURE', licenseType : LicenseType.EmsNamed}
      service.getCustomerData(feature).subscribe();
    
      const testRequest = httpTestingController.expectOne(
        configStub.licenseURI + `/account?feature=${configStub.features[0].coreFeature}&licenseType=${configStub.features[0].licenseType}`
      );
      expect(testRequest.request.method).toEqual('GET');
    
      expect(testRequest.request.url).toEqual(
        configStub.licenseURI + `/account?feature=${configStub.features[0].coreFeature}&licenseType=${configStub.features[0].licenseType}`
      );
    });
    it('should return list of customers', () => {
      const service: LicenseService = TestBed.inject(LicenseService);
      const customers = [{ id: 123, name: 'test', accountId: 'test' }, { id: 124, name: 'test-1', accountId: 'test-1' }];

      const spy = spyOn(service as any, 'getCustomerData').and.returnValue(of(customers));

      spyOn(service as any, 'getCustomers').and.callThrough();
      service.getCustomers().subscribe(data => {
        expect(data.length).toEqual(2)
      })
    });
  });

  describe('saveCustomer', () => {
    it('should save customer', () => {
      const service: LicenseService = TestBed.inject(LicenseService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const license: License = {
        licenseType: LicenseType.EmsNamed,
        deviceId: '0',
        accountId: 'CUSTOMER-1',
        coreFeature: 'TEST-CORE-FEATURE',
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
});
