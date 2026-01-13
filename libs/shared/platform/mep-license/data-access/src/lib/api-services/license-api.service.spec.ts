import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { LicenseApiService } from './license-api.service';

describe('LicenseApiService', () => {
  let licenseFacade: LicenseFacade;

  beforeEach(() => {
    licenseFacade = MockService(LicenseFacade, {
      licenseAccountId$: of('customer-id'),
      license$: of({ productSku: 'sku1' } as TrimbleLicense),
    });
    TestBed.configureTestingModule({
      providers: [LicenseApiService, { provide: LicenseFacade, useValue: licenseFacade }],
    });
  });

  describe('licenseAccountId$', () => {
    it('should be LicenseFacade.licenseAccountId$', () => {
      const service = TestBed.inject(LicenseApiService);
      expect(service.licenseAccountId$).toBe(licenseFacade.licenseAccountId$);
    });
  });

  describe('licenseAccountId', () => {
    it('should be LicenseFacade.licenseAccountId', () => {
      const service = TestBed.inject(LicenseApiService);
      expect(service.licenseAccountId()).toBe('customer-id');
    });
  });

  describe('productSKUs', () => {
    it('should return the features from the license', () => {
      const service = TestBed.inject(LicenseApiService);
      expect(service.productSku()).toEqual('sku1');
    });

    it('should return null if the license is not available', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.license$ = of(null);

      const service = TestBed.inject(LicenseApiService);
      expect(service.productSku()).toBeNull();
    });
  });

  describe('license$', () => { 
    it('should be LicenseFacade.license$', () => {
      const service = TestBed.inject(LicenseApiService);
      expect(service.license$).toBe(licenseFacade.license$);
    });
  });
});
