import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AssetIqPortalStateService } from './asset-iq-portal-state.service';

describe('AssetIqPortalStateService', () => {
  const sessionToken = { jwt: 'fake.jwt.token' } as SessionToken;

  const authenticateApiStub = {
    sessionToken$: of(sessionToken),
    isAuthenticated$: of(true),
    validAuthentication$: of(true),
    logout: jest.fn(),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AssetIqPortalStateService, { provide: AuthenticateApi, useValue: authenticateApiStub }],
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be created', () => {
    expect(TestBed.inject(AssetIqPortalStateService)).toBeTruthy();
  });

  it('should expose sessionToken$ from AuthenticateApi', (done) => {
    const service = TestBed.inject(AssetIqPortalStateService);

    service.sessionToken$.subscribe((token) => {
      expect(token).toEqual(sessionToken);
      done();
    });
  });

  it('should expose isAuthenticated$ from AuthenticateApi', (done) => {
    const service = TestBed.inject(AssetIqPortalStateService);

    service.isAuthenticated$.subscribe((isAuthenticated) => {
      expect(isAuthenticated).toBe(true);
      done();
    });
  });

  it('should expose validAuthentication$ from AuthenticateApi', (done) => {
    const service = TestBed.inject(AssetIqPortalStateService);

    service.validAuthentication$.subscribe((isValid) => {
      expect(isValid).toBe(true);
      done();
    });
  });

  it('should delegate logout to AuthenticateApi', () => {
    const service = TestBed.inject(AssetIqPortalStateService);

    service.logout('/transition');

    expect(authenticateApiStub.logout).toHaveBeenCalledWith('/transition');
  });
});
