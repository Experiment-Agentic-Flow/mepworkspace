import { TestBed } from '@angular/core/testing';
import { HttpEvent, HttpHandler, HttpRequest, HttpSentEvent } from '@angular/common/http';
import { of } from 'rxjs';
import { TokenExpirationInterceptorService } from './token-expiration-interceptor.service';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

describe('TokenExpirationInterceptorService', () => {
  let service: TokenExpirationInterceptorService;
  let mockMepAuthenticateFacade: Partial<MepAuthenticateFacade>;
  let mockHttpHandler: jest.Mocked<HttpHandler>;

  beforeEach(() => {
    mockMepAuthenticateFacade = {
      sessionToken$: of(),
      logout: jest.fn(),
    };

    mockHttpHandler = {
      handle: jest.fn(),
    } as jest.Mocked<HttpHandler>;

    TestBed.configureTestingModule({
      providers: [
        TokenExpirationInterceptorService,
        { provide: MepAuthenticateFacade, useValue: mockMepAuthenticateFacade },
        { provide: HttpHandler, useValue: mockHttpHandler },
      ],
    });

    service = TestBed.inject(TokenExpirationInterceptorService);
  });

  it('should call next.handle() and not call logout if token is valid', () => {
    const token = {
      expires: new Date(Date.now() + 10000).toISOString(),
      name: 'Test-Name',
      email: 'Test-Email',
    } as SessionToken;
    const httpRequest = new HttpRequest('GET', '/test');
    mockMepAuthenticateFacade.sessionToken$ = of(token);
    mockHttpHandler.handle.mockReturnValue(of({} as HttpEvent<HttpSentEvent>));

    service.intercept(httpRequest, mockHttpHandler).subscribe();

    expect(mockHttpHandler.handle).toHaveBeenCalledWith(httpRequest);
    expect(mockMepAuthenticateFacade.logout).not.toHaveBeenCalled();
  });

  it('should call logout if token is expired', () => {
    const token = {
      expires: new Date(Date.now() - 10000).toISOString(),
      name: 'Test-Name',
      email: 'Test-Email',
    } as SessionToken;
    const httpRequest = new HttpRequest('GET', '/test');
    mockMepAuthenticateFacade.sessionToken$ = of(token);
    mockHttpHandler.handle.mockReturnValue(of({} as HttpEvent<HttpSentEvent>));

    service.intercept(httpRequest, mockHttpHandler).subscribe();

    expect(mockMepAuthenticateFacade.logout).toHaveBeenCalled();
    expect(service.isLoggingOut).toBe(true);
  });

  it('should not call logout when token is null', () => {
    const httpRequest = new HttpRequest('GET', '/test');
    mockMepAuthenticateFacade.sessionToken$ = of(null as unknown as SessionToken);
    mockHttpHandler.handle.mockReturnValue(of({} as HttpEvent<HttpSentEvent>));

    service.intercept(httpRequest, mockHttpHandler).subscribe();

    expect(mockMepAuthenticateFacade.logout).not.toHaveBeenCalled();
  });

  it('should not call logout again when already logging out', () => {
    const expiredToken = {
      expires: new Date(Date.now() - 10000).toISOString(),
      name: 'Test-Name',
      email: 'Test-Email',
    } as SessionToken;
    const httpRequest = new HttpRequest('GET', '/test');
    mockMepAuthenticateFacade.sessionToken$ = of(expiredToken);
    mockHttpHandler.handle.mockReturnValue(of({} as HttpEvent<HttpSentEvent>));
    service.isLoggingOut = true;

    service.intercept(httpRequest, mockHttpHandler).subscribe();

    expect(mockMepAuthenticateFacade.logout).not.toHaveBeenCalled();
  });
});
