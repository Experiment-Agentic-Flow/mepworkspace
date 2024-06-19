import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { of, ReplaySubject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { LicenseApiService } from './license-api.service';
import { LicenseFacade, MepLicenseConfig, SharedMepLicenseDataAccessModule } from '@hcworkspace/shared/platform/mep-license/data-access';
import { LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';
import { LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

describe('LicenseApiService', () => {
  let actions$: ReplaySubject<any>;
  let mockLicenseFacade;
  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    mockLicenseFacade = { featureFlagData$: of({ testFeature: false }) };
    TestBed.configureTestingModule({
      providers: [
        LicenseApiService,
        provideMockStore({}),
        provideMockActions(() => actions$),
        { provide: LicenseFacade, useValue: mockLicenseFacade },
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('SharedMepLicenseDataAccessModule', () => {
    it('should provide the LicenseApi when forRoot is called', () => {
      const config: MepLicenseConfig = {
        licenseURI: 'testURI',
        licenseURIv4: 'testURIv4',
        features: [],
        maxPooledLicenseRenewalLimit: 1,
        useLicenseV4: LicenseV4Using.On,
      };
      const moduleWithProviders = SharedMepLicenseDataAccessModule.forRoot(config);

      expect(moduleWithProviders.ngModule).toBe(SharedMepLicenseDataAccessModule);
      expect(moduleWithProviders.providers).toEqual([
        { provide: MepLicenseConfig, useValue: config },
        { provide: LicenseApi, useExisting: LicenseApiService }
      ]);
    });
  });

  describe('getFeatureFlagStatus', () => {
    it('should provide the feature flag from license facade', () => {
      const subject = TestBed.inject(LicenseApiService);
      subject.getFeatureFlagStatus('testFeature').subscribe(response => {
        expect(response).toBe(true);
      });
    });
  });
});
