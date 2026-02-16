import { TestBed } from '@angular/core/testing';
import { ENVIRONMENT_REGION, ENVIRONMENT_TYPE, PLATFORM_SERVICES_URI } from '@hcworkspace/shared/platform/tokens';
import { API_SERVICE_BASE_URI, FEATURE_FLAGS_BASE_URI } from './tokens';

describe('Fabui Projects Data Access Tokens', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should build feature flags base uri from platform services uri', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: PLATFORM_SERVICES_URI, useValue: 'https://platform.test' }],
    });

    const uri = TestBed.inject(FEATURE_FLAGS_BASE_URI);
    expect(uri).toBe('https://platform.test/featureflags');
  });

  it('should build api service base uri for dev', () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: ENVIRONMENT_TYPE, useValue: 'dev' },
        { provide: ENVIRONMENT_REGION, useValue: 'NA' },
      ],
    });

    const uri = TestBed.inject(API_SERVICE_BASE_URI);
    expect(uri).toBe('https://dev-corsaapi.mepdevelopment.net/corsaservice');
  });

  it('should build api service base uri for stg', () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: ENVIRONMENT_TYPE, useValue: 'stg' },
        { provide: ENVIRONMENT_REGION, useValue: 'NA' },
      ],
    });

    const uri = TestBed.inject(API_SERVICE_BASE_URI);
    expect(uri).toBe('https://stg-corsaapi.mepdevelopment.net/corsaservice');
  });

  it('should build api service base uri for prod (EU region)', () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: ENVIRONMENT_TYPE, useValue: 'prod' },
        { provide: ENVIRONMENT_REGION, useValue: 'EU' },
      ],
    });

    const uri = TestBed.inject(API_SERVICE_BASE_URI);
    expect(uri).toBe('https://corsaapi.trimbleplatform.net/corsaservice');
  });

  it('should build api service base uri for prod (NA region)', () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: ENVIRONMENT_TYPE, useValue: 'prod' },
        { provide: ENVIRONMENT_REGION, useValue: 'NA' },
      ],
    });

    const uri = TestBed.inject(API_SERVICE_BASE_URI);
    expect(uri).toBe('https://corsaapi.trimbleplatform.net/corsaservice');
  });

  it('should throw for unsupported environment type', () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: ENVIRONMENT_TYPE, useValue: 'qa' },
        { provide: ENVIRONMENT_REGION, useValue: 'NA' },
      ],
    });

    expect(() => {
      TestBed.inject(API_SERVICE_BASE_URI);
    }).toThrow(/Unsupported environment type: qa/);
  });
});
