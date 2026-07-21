import { inject } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  ADMIN_ASSIST_BASE_URI,
  ADMIN_ASSIST_HOST_OVERRIDE_URI,
  DISTRIBUTOR_ONBOARDING_BASE_URI,
  DISTRIBUTOR_ONBOARDING_HOST_OVERRIDE_URI,
  ERP_REGISTRATION_BASE_URI,
  ERP_REGISTRATION_HOST_OVERRIDE_URI,
} from './token';
import {
  ENVIRONMENT_REGION,
  ENVIRONMENT_TYPE,
  TRIMBLE_CLOUD_API_URI_FACTORY_STAGE_DEFAULT,
} from '@hcworkspace/shared/platform/tokens';

describe('AdminAssistPortalToken', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: TRIMBLE_CLOUD_API_URI_FACTORY_STAGE_DEFAULT,
          useValue: (env: string, region: string) => `https://cloud-${region}-${env}.trimble.com`,
        },
        { provide: ENVIRONMENT_TYPE, useValue: 'dev' },
        { provide: ENVIRONMENT_REGION, useValue: 'NA' },
      ],
    });
  });

  describe('Admin Assist Service', () => {
    it('should return empty string as default for ADMIN_ASSIST_HOST_OVERRIDE_URI', () => {
      const value = TestBed.runInInjectionContext(() => inject(ADMIN_ASSIST_HOST_OVERRIDE_URI));

      expect(value).toBe('');
    });

    it('should build correct URI for non-prod environment', () => {
      const uri = TestBed.runInInjectionContext(() => inject(ADMIN_ASSIST_BASE_URI));

      expect(uri).toBe('https://cloud-NA-dev.trimble.com/admin-assist-dev/v1');
    });

    it('should build correct URI for prod environment', () => {
      TestBed.overrideProvider(ENVIRONMENT_TYPE, { useValue: 'prod' });

      const uri = TestBed.runInInjectionContext(() => inject(ADMIN_ASSIST_BASE_URI));
      expect(uri).toBe('https://cloud-NA-prod.trimble.com/admin-assist/v1');
    });

    it('should use host override URI if provided', () => {
      TestBed.overrideProvider(ADMIN_ASSIST_HOST_OVERRIDE_URI, { useValue: 'https://override-host.trimble.com' });

      const uri = TestBed.runInInjectionContext(() => inject(ADMIN_ASSIST_BASE_URI));
      expect(uri).toBe('https://override-host.trimble.com/v1');
    });
  });

  describe('ERP Registration Service', () => {
    it('should return empty string as default for ERP_REGISTRATION_HOST_OVERRIDE_URI', () => {
      const value = TestBed.runInInjectionContext(() => inject(ERP_REGISTRATION_HOST_OVERRIDE_URI));

      expect(value).toBe('');
    });

    it('should build correct URI for non-prod environment', () => {
      const uri = TestBed.runInInjectionContext(() => inject(ERP_REGISTRATION_BASE_URI));

      expect(uri).toBe('https://cloud-NA-dev.trimble.com/erp-registration-dev/v1');
    });

    it('should build correct URI for prod environment', () => {
      TestBed.overrideProvider(ENVIRONMENT_TYPE, { useValue: 'prod' });

      const uri = TestBed.runInInjectionContext(() => inject(ERP_REGISTRATION_BASE_URI));
      expect(uri).toBe('https://cloud-NA-prod.trimble.com/erp-registration/v1');
    });

    it('should use host override URI if provided', () => {
      TestBed.overrideProvider(ERP_REGISTRATION_HOST_OVERRIDE_URI, { useValue: 'https://override-host.trimble.com' });

      const uri = TestBed.runInInjectionContext(() => inject(ERP_REGISTRATION_BASE_URI));
      expect(uri).toBe('https://override-host.trimble.com/v1');
    });
  });

  describe('Distributor Onboarding Service', () => {
    it('should return empty string as default for DISTRIBUTOR_ONBOARDING_HOST_OVERRIDE_URI', () => {
      const value = TestBed.runInInjectionContext(() => inject(DISTRIBUTOR_ONBOARDING_HOST_OVERRIDE_URI));

      expect(value).toBe('');
    });

    it('should build correct URI for non-prod environment', () => {
      const uri = TestBed.runInInjectionContext(() => inject(DISTRIBUTOR_ONBOARDING_BASE_URI));

      expect(uri).toBe('https://cloud-NA-dev.trimble.com/distributor-onboarding-dev/v1');
    });

    it('should build correct URI for prod environment', () => {
      TestBed.overrideProvider(ENVIRONMENT_TYPE, { useValue: 'prod' });

      const uri = TestBed.runInInjectionContext(() => inject(DISTRIBUTOR_ONBOARDING_BASE_URI));
      expect(uri).toBe('https://cloud-NA-prod.trimble.com/distributor-onboarding/v1');
    });

    it('should use host override URI if provided', () => {
      TestBed.overrideProvider(DISTRIBUTOR_ONBOARDING_HOST_OVERRIDE_URI, {
        useValue: 'https://override-host.trimble.com',
      });

      const uri = TestBed.runInInjectionContext(() => inject(DISTRIBUTOR_ONBOARDING_BASE_URI));
      expect(uri).toBe('https://override-host.trimble.com/v1');
    });
  });
});
