import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { MepAuthenticateDataAccessConfig } from '../config/mep-authenticate-data-access.config';
import { MepCredentialService } from './mep-credential.service';
import { SessionToken } from '../models/session-token.model';
import { SessionResponse } from '../models/session-response.model';
import { Router, Routes } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { AUTHENTICATION_BASE_URI, AUTHORIZATION_BASE_URI } from '@hcworkspace/shared/platform/mep-authenticate/tokens';

describe('MepCredentialService', () => {
  let credentialsService: MepCredentialService;
  let configStub: MepAuthenticateDataAccessConfig;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    configStub = {
      tpaasUrl: 'http://tpaas',
      redirectUrl: 'http://redirect',
      clientIdQ: 'clientIdQ',
      consumerKey: 'consumerKey',
    } as MepAuthenticateDataAccessConfig;

    const routes: Routes = [{ path: 'apiError', component: MepCredentialService }];

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, RouterTestingModule.withRoutes(routes)],
      providers: [
        MepCredentialService,
        { provide: MepAuthenticateDataAccessConfig, useValue: configStub },
        { provide: AUTHENTICATION_BASE_URI, useValue: 'http://service/authentications' },
        { provide: AUTHORIZATION_BASE_URI, useValue: 'http://service/authorizations' },
      ],
    });

    httpTestingController = TestBed.inject(HttpTestingController);
    credentialsService = TestBed.inject(MepCredentialService);
  });

  it('should be created', () => {
    const service: MepCredentialService = TestBed.inject(MepCredentialService);
    expect(service).toBeTruthy();
  });

  describe('log in via tpass', () => {
    it('should log in', () => {
      const authenticationBaseURI = TestBed.inject(AUTHENTICATION_BASE_URI);

      credentialsService.loginAuthViaTpaas('code', 'product').subscribe((_) => {});

      const req = httpTestingController.expectOne(`${authenticationBaseURI}/v3/authentication/code/product`);
      expect(req.request.method).toEqual('POST');

      const token: SessionToken = <any>{ uuid: 'uuid' };
      req.flush(token);
    });

    it('should login and error', () => {
      const authenticationBaseURI = TestBed.inject(AUTHENTICATION_BASE_URI);
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');
      credentialsService.loginAuthViaTpaas('code', 'product').subscribe((_) => {});

      const req = httpTestingController
        .expectOne(`${authenticationBaseURI}/v3/authentication/code/product`)
        .error(new ErrorEvent('network error'));
      expect(req).toBeFalsy();
      expect(routerSpy).toHaveBeenCalledWith(['apiError'], {
        queryParams: {
          source: 'auth',
          errorMessage: 'Http failure response for http://service/authentications/v3/authentication/code/product: 0 ',
        },
      });
    });

    it('should navigate to apiError with auth context when login fails with HttpErrorResponse', () => {
      const authenticationBaseURI = TestBed.inject(AUTHENTICATION_BASE_URI);
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');

      credentialsService.loginAuthViaTpaas('code', 'product').subscribe();

      httpTestingController
        .expectOne(`${authenticationBaseURI}/v3/authentication/code/product`)
        .flush(
          { error: 'invalid_grant', error_description: 'redirect_uri is invalid' },
          { status: 400, statusText: 'Bad Request' }
        );

      expect(routerSpy).toHaveBeenCalledWith(['apiError'], {
        queryParams: {
          source: 'auth',
          status: '400',
          errorMessage: 'redirect_uri is invalid',
        },
      });
    });

    it('should include string and message error payloads in apiError query params', () => {
      const authenticationBaseURI = TestBed.inject(AUTHENTICATION_BASE_URI);
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');

      credentialsService.loginAuthViaTpaas('code', 'product').subscribe();
      httpTestingController
        .expectOne(`${authenticationBaseURI}/v3/authentication/code/product`)
        .flush('OAuth failed', { status: 401, statusText: 'Unauthorized' });

      expect(routerSpy).toHaveBeenCalledWith(['apiError'], {
        queryParams: {
          source: 'auth',
          status: '401',
          errorMessage: 'OAuth failed',
        },
      });

      credentialsService.loginAuthViaTpaas('code', 'product').subscribe();
      httpTestingController
        .expectOne(`${authenticationBaseURI}/v3/authentication/code/product`)
        .flush({ message: 'license service unavailable' }, { status: 503, statusText: 'Service Unavailable' });

      expect(routerSpy).toHaveBeenCalledWith(['apiError'], {
        queryParams: {
          source: 'auth',
          status: '503',
          errorMessage: 'license service unavailable',
        },
      });
    });

    it('should omit empty auth error messages from apiError query params', () => {
      const authenticationBaseURI = TestBed.inject(AUTHENTICATION_BASE_URI);
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');

      credentialsService.loginAuthViaTpaas('code', 'product').subscribe();
      httpTestingController
        .expectOne(`${authenticationBaseURI}/v3/authentication/code/product`)
        .flush('   ', { status: 400, statusText: 'Bad Request' });

      expect(routerSpy).toHaveBeenCalledWith(['apiError'], {
        queryParams: {
          source: 'auth',
          status: '400',
        },
      });
    });

    it('should navigate with auth source only for non-http errors', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');

      (credentialsService as unknown as { showApiError(error: unknown): void }).showApiError({});

      expect(routerSpy).toHaveBeenCalledWith(['apiError'], {
        queryParams: { source: 'auth' },
      });
    });

    it('should omit auth errorMessage when the response has no extractable details', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');
      const error = new HttpErrorResponse({ status: 500, statusText: 'Server Error', error: {} });
      Object.defineProperty(error, 'message', { value: '' });

      (credentialsService as unknown as { showApiError(error: unknown): void }).showApiError(error);

      expect(routerSpy).toHaveBeenCalledWith(['apiError'], {
        queryParams: {
          source: 'auth',
          status: '500',
        },
      });
    });
  });

  describe('getSession', () => {
    it('should return SessionResponse', (done) => {
      const authorizationBaseURI = TestBed.inject(AUTHORIZATION_BASE_URI);
      const accessToken = 'fakeAccessToken';
      const sessionResponse = { accessToken } as SessionResponse;

      credentialsService.getSession(accessToken).subscribe((session) => {
        expect(session).toEqual(sessionResponse);
        done();
      });

      const testRequest = httpTestingController.expectOne(`${authorizationBaseURI}/session`);
      testRequest.flush(sessionResponse);

      expect(testRequest.request.headers.get('Authorization')).toBe('Bearer fakeAccessToken');
    });

    it('should return null on error', (done) => {
      const authorizationBaseURI = TestBed.inject(AUTHORIZATION_BASE_URI);
      credentialsService.getSession('fakeAccessToken').subscribe((session) => {
        expect(session).toBeNull();
        done();
      });

      const testRequest = httpTestingController.expectOne(`${authorizationBaseURI}/session`);
      testRequest.flush({ success: false }, { status: 400, statusText: 'Bad Request' });
    });
  });

  describe('deleteSession', () => {
    it('should call delete on the authorization service', (done) => {
      const authorizationBaseURI = TestBed.inject(AUTHORIZATION_BASE_URI);
      const accessToken = 'fakeAccessToken';
    
      credentialsService.deleteSession(accessToken).subscribe((session) => {
        expect(session).toEqual(true);
        done();
      });

      const testRequest = httpTestingController.expectOne(`${authorizationBaseURI}/session/fakeAccessToken`);
      testRequest.flush(true);

      expect(testRequest.request.method).toEqual('DELETE');
    });
  });

  describe('refreshAuthorizationSession', () => {
    it('should return SessionResponse on success', (done) => {
      const authorizationBaseURI = TestBed.inject(AUTHORIZATION_BASE_URI);
      const accessToken = 'newAccessToken';
      const sessionResponse = { accessToken } as SessionResponse;

      credentialsService.refreshAuthorizationSession(accessToken, 'oldAccessToken').subscribe((session) => {
        expect(session).toEqual(sessionResponse);
        done();
      });

      const testRequest = httpTestingController.expectOne(`${authorizationBaseURI}/session/refresh/oldAccessToken`);
      testRequest.flush(sessionResponse);

      expect(testRequest.request.headers.get('Authorization')).toBe('Bearer newAccessToken');
      expect(testRequest.request.headers.get('content-type')).toBe('application/json');
    });

    it('should return null on error', (done) => {
      const authorizationBaseURI = TestBed.inject(AUTHORIZATION_BASE_URI);
      credentialsService.refreshAuthorizationSession('newAccessToken', 'oldAccessToken').subscribe((session) => {
        expect(session).toBeNull();
        done();
      });

      const testRequest = httpTestingController.expectOne(`${authorizationBaseURI}/session/refresh/oldAccessToken`);
      testRequest.flush({ success: false }, { status: 400, statusText: 'Bad Request' });
    });
  });

  describe('is the session valid', () => {
    it('should check session', () => {
      const authorizationBaseURI = TestBed.inject(AUTHORIZATION_BASE_URI);
      credentialsService.isSessionValid().subscribe((_) => {});

      const req = httpTestingController.expectOne(`${authorizationBaseURI}/session`);
      expect(req.request.method).toEqual('GET');
    });

    it('should error on session check', () => {
      const authorizationBaseURI = TestBed.inject(AUTHORIZATION_BASE_URI);
      credentialsService.isSessionValid().subscribe((_) => {});

      const req = httpTestingController
        .expectOne(`${authorizationBaseURI}/session`)
        .error(new ErrorEvent('network error'));
      expect(req).toBeFalsy();
    });
  });

  describe('it should log out', () => {
    it('should log out', () => {
      const authenticationBaseURI = TestBed.inject(AUTHENTICATION_BASE_URI);
      credentialsService.logout('foobar').subscribe((_) => {});

      const req = httpTestingController.expectOne(`${authenticationBaseURI}/v3/authentication/foobar`);
      expect(req.request.method).toEqual('DELETE');
    });

    it('should hit an error logging out', () => {
      const authenticationBaseURI = TestBed.inject(AUTHENTICATION_BASE_URI);
      credentialsService.logout('foobar').subscribe((_) => {});

      const req = httpTestingController
        .expectOne(`${authenticationBaseURI}/v3/authentication/foobar`)
        .error(new ErrorEvent('network error'));
      expect(req).toBeFalsy();
    });
  });

  describe('refreshToken', () => {
    it('should get a new session token for the provided access token being refreshed', () => {
      const authenticationBaseURI = TestBed.inject(AUTHENTICATION_BASE_URI);
      let result;
      credentialsService.refreshToken('access-token').subscribe((response) => (result = response));
      const req = httpTestingController.expectOne(`${authenticationBaseURI}/v3/authentication/refresh/access-token`);
      const token: SessionToken = <any>{ uuid: 'uuid' };
      req.flush(token);

      expect(result).toEqual(token);

      expect(req.request.method).toEqual('POST');
      expect(result).toEqual(token);
    });
  });
});
