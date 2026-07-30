import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AssetIqPortalStateService } from './asset-iq-portal-state.service';

describe('AssetIqPortalStateService', () => {
  const sessionToken = { jwt: 'fake.jwt.token' } as SessionToken;

  const mepAuthenticationFacadeStub = {
    sessionToken$: of(sessionToken),
    isAuthenticated$: of(true),
    validAuthentication$: of(true),
    logout: jest.fn(),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        AssetIqPortalStateService,
        { provide: MepAuthenticateFacade, useValue: mepAuthenticationFacadeStub },
      ],
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be created', () => {
    expect(TestBed.inject(AssetIqPortalStateService)).toBeTruthy();
  });

  it('should expose sessionToken$ from the authenticate facade', (done) => {
    const service = TestBed.inject(AssetIqPortalStateService);

    service.sessionToken$.subscribe((token) => {
      expect(token).toEqual(sessionToken);
      done();
    });
  });

  it('should expose isAuthenticated$ from the authenticate facade', (done) => {
    const service = TestBed.inject(AssetIqPortalStateService);

    service.isAuthenticated$.subscribe((isAuthenticated) => {
      expect(isAuthenticated).toBe(true);
      done();
    });
  });

  it('should expose validAuthentication$ from the authenticate facade', (done) => {
    const service = TestBed.inject(AssetIqPortalStateService);

    service.validAuthentication$.subscribe((isValid) => {
      expect(isValid).toBe(true);
      done();
    });
  });

  it('should delegate logout to the authenticate facade', () => {
    const service = TestBed.inject(AssetIqPortalStateService);

    service.logout('/transition');

    expect(mepAuthenticationFacadeStub.logout).toHaveBeenCalledWith('/transition');
  });
});
