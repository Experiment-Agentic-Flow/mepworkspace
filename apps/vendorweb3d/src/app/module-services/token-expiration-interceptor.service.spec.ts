import { TestBed } from '@angular/core/testing';
import { HttpEvent, HttpHandler, HttpRequest } from '@angular/common/http';
import { of } from 'rxjs';
import { TokenExpirationInterceptorService } from './token-expiration-interceptor.service';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

describe('TokenExpirationInterceptorService', () => {
  let service: TokenExpirationInterceptorService;
  let mockMepAuthenticateFacade: jest.Mocked<MepAuthenticateFacade>;
  let mockHttpHandler: jest.Mocked<HttpHandler>;

  beforeEach(() => {
    mockMepAuthenticateFacade = {
      sessionToken$: of(),
      logout: jest.fn(),
    } as any;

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
    const token: SessionToken = { expires: new Date(Date.now() + 10000).toISOString() } as any;
    const httpRequest = new HttpRequest('GET', '/test');
    mockMepAuthenticateFacade.sessionToken$ = of(token);
    mockHttpHandler.handle.mockReturnValue(of({} as HttpEvent<any>));

    service.intercept(httpRequest, mockHttpHandler).subscribe();

    expect(mockHttpHandler.handle).toHaveBeenCalledWith(httpRequest);
    expect(mockMepAuthenticateFacade.logout).not.toHaveBeenCalled();
  });

  it('should call logout if token is expired', () => {
    const token: SessionToken = { expires: new Date(Date.now() - 10000).toISOString() } as any;
    const httpRequest = new HttpRequest('GET', '/test');
    mockMepAuthenticateFacade.sessionToken$ = of(token);
    mockHttpHandler.handle.mockReturnValue(of({} as HttpEvent<any>));

    service.intercept(httpRequest, mockHttpHandler).subscribe();

    expect(mockMepAuthenticateFacade.logout).toHaveBeenCalled();
    expect(service.isLoggingOut).toBe(true);
  });
});
