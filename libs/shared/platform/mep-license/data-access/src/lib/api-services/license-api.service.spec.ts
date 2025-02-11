import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { LicenseApiService } from './license-api.service';

describe('LicenseApiService', () => {
  let licenseFacade: LicenseFacade;

  beforeEach(() => {
    licenseFacade = MockService(LicenseFacade, {
      licenseAccountId$: of('customer-id'),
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
});
