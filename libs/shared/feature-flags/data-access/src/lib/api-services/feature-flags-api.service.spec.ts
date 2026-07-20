import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { FeatureFlagsApiService } from './feature-flags-api.service';
import { FeatureFlagsFacade } from '../+state/feature-flags/feature-flags.facade';
import { MepFeatureConfig } from '../config/feature-flags-config';
import { SharedFeatureFlagsDataAccessModule } from '../shared-feature-flags-data-access.module';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { MepFeatureConfigService } from '../config/feature-flags-config.service';

describe('FeatureFlagsApiService', () => {
  let featureFlagsFacade;

  beforeEach(() => {
    featureFlagsFacade = {
      featureFlagData$: of({ testFeature: true }),
      isUkLicenseFlag$: of(true),
      isNALicenseFlag$: of(true),
      isSendToERPEnabled$: of(true),
    };

    TestBed.configureTestingModule({
      providers: [FeatureFlagsApiService, { provide: FeatureFlagsFacade, useValue: featureFlagsFacade }],
    });
  });

  describe('SharedFeatureFlagsDataAccessModule', () => {
    it('should provide the FeatureFlagsApi when forRoot is called', () => {
      const config: MepFeatureConfig = {
        featureFlagURI: 'testURI',
      };
      const moduleWithProviders = SharedFeatureFlagsDataAccessModule.forRoot(config);

      expect(moduleWithProviders.ngModule).toBe(SharedFeatureFlagsDataAccessModule);
      expect(moduleWithProviders.providers).toEqual([
        { provide: MepFeatureConfigService, useValue: config },
        { provide: FeatureFlagsApi, useExisting: FeatureFlagsApiService },
      ]);
    });
  });

  describe('getFlagStatus', () => {
    it('should provide the feature flag from license facade', () => {
      const subject = TestBed.inject(FeatureFlagsApiService);

      const result = subject.getFlagStatus('testFeature');

      expect(result()).toBe(true);
    });
  });

  describe('isUkLicense ', () => {
    it('should provide isUkLicense flag data', () => {
      const subject = TestBed.inject(FeatureFlagsApiService);

      const result = subject.isUkLicense();

      expect(result).toBe(true);
    });
  });

  describe('isNALicense ', () => {
    it('should provide isNALicense flag data', () => {
      const subject = TestBed.inject(FeatureFlagsApiService);

      const result = subject.isNALicense();

      expect(result).toBe(true);
    });
  });

  describe('isSendToERPEnabled$', () => {
    it('should provide isSendToERPEnabled flag data', () => {
      const subject = TestBed.inject(FeatureFlagsApiService);

      subject.isSendToERPEnabled$.subscribe((value) => {
        expect(value).toBe(true);
      });
    });
  });
});
