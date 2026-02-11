import { TestBed } from '@angular/core/testing';
import {
  PROFILE_API_URL,
  MY_TRIMBLE_PROFILE_URL,
} from './profile-api.tokens';
import {
  ENVIRONMENT_TYPE,
  ENVIRONMENT_REGION,
} from '@hcworkspace/shared/platform/tokens';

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

      expect(token).toBe('https://cloud.stage.api.trimblecloud.com/tcloud-profiles-stage/1.0');
    });

    it('should resolve stg environment URL', () => {
      TestBed.configureTestingModule({
        providers: [
          { provide: ENVIRONMENT_TYPE, useValue: 'stg' },
          { provide: ENVIRONMENT_REGION, useValue: 'NA' },
        ],
      });
      const token = TestBed.inject(PROFILE_API_URL);

      expect(token).toBe('https://cloud.stage.api.trimblecloud.com/tcloud-profiles-stage/1.0');
    });

    it('should resolve prod NA environment URL', () => {
      TestBed.configureTestingModule({
        providers: [
          { provide: ENVIRONMENT_TYPE, useValue: 'prod' },
          { provide: ENVIRONMENT_REGION, useValue: 'NA' },
        ],
      });
      const token = TestBed.inject(PROFILE_API_URL);

      expect(token).toBe('https://cloud.api.trimble.com/access-management/1.0');
    });

    it('should resolve prod EU environment URL', () => {
      TestBed.configureTestingModule({
        providers: [
          { provide: ENVIRONMENT_TYPE, useValue: 'prod' },
          { provide: ENVIRONMENT_REGION, useValue: 'EU' },
        ],
      });
      const token = TestBed.inject(PROFILE_API_URL);

      expect(token).toBe('https://eu1.api.trimble.com/access-management/1.0');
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
});
