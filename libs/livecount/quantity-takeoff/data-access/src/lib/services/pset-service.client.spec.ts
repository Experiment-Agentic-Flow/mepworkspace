import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { Subject } from 'rxjs';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { PSET_SERVICE_URI } from '@hcworkspace/livecount/quantity-takeoff/tokens';
import { PsetServiceClient } from './pset-service.client';

describe('PsetServiceClient', () => {
  let authenticateApi: jest.Mocked<AuthenticateApi>;
  let accessToken$: Subject<string>;

  beforeEach(() => {
    jest.resetAllMocks();
    accessToken$ = new Subject<string>();
    authenticateApi = MockService(AuthenticateApi, {
      accessToken$: accessToken$.asObservable(),
    }) as jest.Mocked<AuthenticateApi>;

    TestBed.configureTestingModule({
      providers: [
        PsetServiceClient,
        { provide: PSET_SERVICE_URI, useValue: 'https://example.com/pset' },
        { provide: AuthenticateApi, useFactory: () => authenticateApi },
      ],
    });
  });

  it('should be created', () => {
    const client = TestBed.inject(PsetServiceClient);
    expect(client).toBeTruthy();
  });

  it('should set serviceUri with trailing slash from the injected token', () => {
    const client = TestBed.inject(PsetServiceClient);
    expect(client.config.serviceUri).toBe('https://example.com/pset/');
  });

  it('should update credentials when accessToken$ emits a non-null token', () => {
    const client = TestBed.inject(PsetServiceClient);

    accessToken$.next('my-token-123');

    expect(client.config.credentials).toEqual({ token: 'my-token-123' });
  });

  it('should not update credentials when accessToken$ emits null', () => {
    const client = TestBed.inject(PsetServiceClient);

    accessToken$.next(null);

    expect(client.config.credentials).toBeUndefined();
  });
});
