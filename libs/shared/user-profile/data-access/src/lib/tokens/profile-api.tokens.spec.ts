import { TestBed } from '@angular/core/testing';
import {
  PROFILE_API_URL,
  MY_TRIMBLE_PROFILE_URL,
  TRIMBLE_PRIVACY_NOTICE_URL,
  TRIMBLE_TERMS_OF_USE_URL,
  TRIMBLE_CA_NOTICE_URL,
  TRIMBLE_PRIVACY_CHOICES_URL,
  MY_TRIMBLE_PRODUCTS_URL,
  TRIMBLE_CONTACT_SUPPORT_URL,
} from './profile-api.tokens';
import { ENVIRONMENT_TYPE, ENVIRONMENT_REGION } from '@hcworkspace/shared/platform/tokens';

describe('Profile API Tokens', () => {
  describe('PROFILE_API_URL', () => {
    it('should resolve dev environment URL', () => {
      TestBed.configureTestingModule({
        providers: [
          { provide: ENVIRONMENT_TYPE, useValue: 'dev' },
          { provide: ENVIRONMENT_REGION, useValue: 'NA' },
        ],
      });
      const token = TestBed.inject(PROFILE_API_URL);

      expect(token).toBe('https://cloud.stage.api.trimblecloud.com/platform/iam/1.0');
    });

    it('should resolve stg environment URL', () => {
      TestBed.configureTestingModule({
        providers: [
          { provide: ENVIRONMENT_TYPE, useValue: 'stg' },
          { provide: ENVIRONMENT_REGION, useValue: 'NA' },
        ],
      });
      const token = TestBed.inject(PROFILE_API_URL);

      expect(token).toBe('https://cloud.stage.api.trimblecloud.com/platform/iam/1.0');
    });

    it('should resolve prod NA environment URL', () => {
      TestBed.configureTestingModule({
        providers: [
          { provide: ENVIRONMENT_TYPE, useValue: 'prod' },
          { provide: ENVIRONMENT_REGION, useValue: 'NA' },
        ],
      });
      const token = TestBed.inject(PROFILE_API_URL);

      expect(token).toBe('https://cloud.api.trimble.com/platform/iam/1.0');
    });

    it('should resolve prod EU environment URL (falls back to NA until EU IAM is deployed)', () => {
      TestBed.configureTestingModule({
        providers: [
          { provide: ENVIRONMENT_TYPE, useValue: 'prod' },
          { provide: ENVIRONMENT_REGION, useValue: 'EU' },
        ],
      });
      const token = TestBed.inject(PROFILE_API_URL);

      expect(token).toBe('https://cloud.api.trimble.com/platform/iam/1.0');
    });
  });

  describe('MY_TRIMBLE_PROFILE_URL', () => {
    it('should resolve dev environment URL', () => {
      TestBed.configureTestingModule({
        providers: [{ provide: ENVIRONMENT_TYPE, useValue: 'dev' }],
      });
      const token = TestBed.inject(MY_TRIMBLE_PROFILE_URL);

      expect(token).toBe('https://stage.myprofile.trimblecloud.com');
    });

    it('should resolve stg environment URL', () => {
      TestBed.configureTestingModule({
        providers: [{ provide: ENVIRONMENT_TYPE, useValue: 'stg' }],
      });
      const token = TestBed.inject(MY_TRIMBLE_PROFILE_URL);

      expect(token).toBe('https://stage.myprofile.trimblecloud.com');
    });

    it('should resolve prod environment URL', () => {
      TestBed.configureTestingModule({
        providers: [{ provide: ENVIRONMENT_TYPE, useValue: 'prod' }],
      });
      const token = TestBed.inject(MY_TRIMBLE_PROFILE_URL);

      expect(token).toBe('https://myprofile.trimble.com');
    });
  });

  describe('TRIMBLE_PRIVACY_NOTICE_URL', () => {
    it('should resolve to Trimble privacy notice URL', () => {
      const token = TestBed.inject(TRIMBLE_PRIVACY_NOTICE_URL);

      expect(token).toBe(
        'https://www.trimble.com/en/our-commitment/responsible-business/data-privacy-and-security/data-privacy-center/privacy-notice'
      );
    });
  });

  describe('TRIMBLE_TERMS_OF_USE_URL', () => {
    it('should resolve to Trimble terms of use URL', () => {
      const token = TestBed.inject(TRIMBLE_TERMS_OF_USE_URL);

      expect(token).toBe('https://www.trimble.com/en/legal/terms-and-conditions/terms-of-use');
    });
  });

  describe('TRIMBLE_CA_NOTICE_URL', () => {
    it('should resolve to Trimble California notice URL', () => {
      const token = TestBed.inject(TRIMBLE_CA_NOTICE_URL);

      expect(token).toBe(
        'https://www.trimble.com/en/our-commitment/responsible-business/data-privacy-and-security/data-privacy-center/ca-residents-notice-at-Collection'
      );
    });
  });

  describe('TRIMBLE_PRIVACY_CHOICES_URL', () => {
    it('should resolve to Trimble privacy choices URL', () => {
      const token = TestBed.inject(TRIMBLE_PRIVACY_CHOICES_URL);

      expect(token).toBe(
        'https://www.trimble.com/en/our-commitment/responsible-business/data-privacy-and-security/data-privacy-center/your-privacy-choices'
      );
    });
  });

  describe('MY_TRIMBLE_PRODUCTS_URL', () => {
    it('should resolve dev environment URL', () => {
      TestBed.configureTestingModule({
        providers: [{ provide: ENVIRONMENT_TYPE, useValue: 'dev' }],
      });
      const token = TestBed.inject(MY_TRIMBLE_PRODUCTS_URL);

      expect(token).toBe('https://stage.accounts.trimble.com/products');
    });

    it('should resolve stg environment URL', () => {
      TestBed.configureTestingModule({
        providers: [{ provide: ENVIRONMENT_TYPE, useValue: 'stg' }],
      });
      const token = TestBed.inject(MY_TRIMBLE_PRODUCTS_URL);

      expect(token).toBe('https://stage.accounts.trimble.com/products');
    });

    it('should resolve prod environment URL', () => {
      TestBed.configureTestingModule({
        providers: [{ provide: ENVIRONMENT_TYPE, useValue: 'prod' }],
      });
      const token = TestBed.inject(MY_TRIMBLE_PRODUCTS_URL);

      expect(token).toBe('https://accounts.trimble.com/products');
    });
  });

  describe('TRIMBLE_CONTACT_SUPPORT_URL', () => {
    it('should resolve to Trimble contact support URL', () => {
      const token = TestBed.inject(TRIMBLE_CONTACT_SUPPORT_URL);

      expect(token).toBe('https://my.trimble.com/s/contactsupport');
    });
  });
});
