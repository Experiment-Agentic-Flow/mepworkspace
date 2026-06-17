import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { LoginOrchestrationStateService } from './login-ochestration-state.service';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

describe('LoginOrchestrationStateService', () => {
  let service: LoginOrchestrationStateService;
  // Use Jest's utility type to get autocomplete on our mocked facade
  let mockMepAuthenticationFacade: jest.Mocked<MepAuthenticateFacade>;

  const mockSessionToken: SessionToken = { accessToken: 'mock-jwt-token' } as SessionToken;

  beforeEach(() => {
    // 1. Define the mock object with Jest spies and mock RxJS streams
    const facadeMock = {
      logout: jest.fn(),
      sessionToken$: of(mockSessionToken),
      isAuthenticated$: of(true),
      validAuthentication$: of(true),
    };

    TestBed.configureTestingModule({
      providers: [
        LoginOrchestrationStateService,
        // 2. Provide the Jest mock instead of the actual facade class
        { provide: MepAuthenticateFacade, useValue: facadeMock }
      ]
    });

    service = TestBed.inject(LoginOrchestrationStateService);
    mockMepAuthenticationFacade = TestBed.inject(MepAuthenticateFacade) as jest.Mocked<MepAuthenticateFacade>;
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('Streams', () => {
    it('should correctly expose sessionToken$ from the facade', (done) => {
      service.sessionToken$.subscribe((token) => {
        expect(token).toEqual(mockSessionToken);
        done();
      });
    });

    it('should correctly expose isAuthenticated$ from the facade', (done) => {
      service.isAuthenticated$.subscribe((isAuthenticated) => {
        expect(isAuthenticated).toBe(true);
        done();
      });
    });

    it('should correctly expose validAuthentication$ from the facade', (done) => {
      service.validAuthentication$.subscribe((isValid) => {
        expect(isValid).toBe(true);
        done();
      });
    });
  });

  describe('logout()', () => {
    it('should delegate the logout call to MepAuthenticateFacade with the provided URL', () => {
      const testLogoutUrl = 'https://myauth.com/logout';
      
      service.logout(testLogoutUrl);

      // Jest specific assertions
      expect(mockMepAuthenticationFacade.logout).toHaveBeenCalledTimes(1);
      expect(mockMepAuthenticationFacade.logout).toHaveBeenCalledWith(testLogoutUrl);
    });
  });
});