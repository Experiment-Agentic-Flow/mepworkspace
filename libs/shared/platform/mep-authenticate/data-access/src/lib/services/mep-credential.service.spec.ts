import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { MepAuthenticateDataAccessConfig } from '../config/mep-authenticate-data-access.config';
import { MepCredentialService } from './mep-credential.service';
import { SessionToken } from '../models/session-token.model';
import { SessionResponse } from '../models/session-response.model';
import { Router, Routes } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';

describe('MepCredentialService', () => {
  let credentialsService: MepCredentialService;
  let configStub: MepAuthenticateDataAccessConfig;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    configStub = {
      authorizationURI: 'http://service/authorizations',
      authenticationURI: 'http://service/authentications',
    } as MepAuthenticateDataAccessConfig;

    const routes: Routes = [{ path: 'apiError', component: MepCredentialService }];

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        RouterTestingModule.withRoutes(routes),
      ],
      providers: [MepCredentialService, { provide: MepAuthenticateDataAccessConfig, useValue: configStub }],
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
      credentialsService.loginAuthViaTpaas('code', 'product').subscribe((_) => { });

      const req = httpTestingController.expectOne('http://service/authentications/authentication/code/product');
      expect(req.request.method).toEqual('POST');

      const token: SessionToken = <any>{ uuid: 'uuid' };
      req.flush(token);
    });

    it('should login and error', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');
      credentialsService.loginAuthViaTpaas('code', 'product').subscribe((_) => { });

      const req = httpTestingController
        .expectOne('http://service/authentications/authentication/code/product')
        .error(new ErrorEvent('network error'));
      expect(req).toBeFalsy();
      expect(routerSpy).toHaveBeenCalledWith(['apiError']);
    });
  });

  describe('getSession', () => {
    it('should return SessionResponse', (done) => {
      const accessToken = 'fakeAccessToken';
      const sessionResponse = { accessToken } as SessionResponse;

      credentialsService.getSession(accessToken).subscribe((session) => {
        expect(session).toEqual(sessionResponse);
        done();
      });

      const testRequest = httpTestingController.expectOne('http://service/authorizations/session');
      testRequest.flush(sessionResponse);

      expect(testRequest.request.headers.get('Authorization')).toBe('Bearer fakeAccessToken');
    });

    it('should return null on error', (done) => {
      credentialsService.getSession('fakeAccessToken').subscribe((session) => {
        expect(session).toBeNull();
        done();
      });

      const testRequest = httpTestingController.expectOne('http://service/authorizations/session');
      testRequest.flush({ success: false }, { status: 400, statusText: 'Bad Request' });
    });
  });

  describe('refreshAuthorizationSession', () => {
    it('should return SessionResponse on success', (done) => {
      const accessToken = 'newAccessToken';
      const sessionResponse = { accessToken } as SessionResponse;

      credentialsService.refreshAuthorizationSession(accessToken, 'oldAccessToken').subscribe((session) => {
        expect(session).toEqual(sessionResponse);
        done();
      });

      const testRequest = httpTestingController.expectOne(
        'http://service/authorizations/session/refresh/oldAccessToken'
      );
      testRequest.flush(sessionResponse);

      expect(testRequest.request.headers.get('Authorization')).toBe('Bearer newAccessToken');
      expect(testRequest.request.headers.get('content-type')).toBe('application/json');
    });

    it('should return null on error', (done) => {
      credentialsService.refreshAuthorizationSession('newAccessToken', 'oldAccessToken').subscribe((session) => {
        expect(session).toBeNull();
        done();
      });

      const testRequest = httpTestingController.expectOne(
        'http://service/authorizations/session/refresh/oldAccessToken'
      );
      testRequest.flush({ success: false }, { status: 400, statusText: 'Bad Request' });
    });
  });

  describe('is the session valid', () => {
    it('should check session', () => {
      credentialsService.isSessionValid().subscribe((_) => { });

      const req = httpTestingController.expectOne('http://service/authorizations/session');
      expect(req.request.method).toEqual('GET');
    });

    it('should error on session check', () => {
      credentialsService.isSessionValid().subscribe((_) => { });

      const req = httpTestingController
        .expectOne('http://service/authorizations/session')
        .error(new ErrorEvent('network error'));
      expect(req).toBeFalsy();
    });
  });

  describe('it should log out', () => {
    it('should log out', () => {
      credentialsService.logout('foobar').subscribe((_) => { });

      const req = httpTestingController.expectOne('http://service/authentications/authentication/foobar');
      expect(req.request.method).toEqual('DELETE');
    });

    it('should hit an error logging out', () => {
      credentialsService.logout('foobar').subscribe((_) => { });

      const req = httpTestingController
        .expectOne('http://service/authentications/authentication/foobar')
        .error(new ErrorEvent('network error'));
      expect(req).toBeFalsy();
    });
  });

  describe('refreshToken', () => {
    it('should get a new session token for the provided access token being refreshed', () => {
      let result;
      credentialsService.refreshToken('access-token').subscribe((response) => (result = response));
      const req = httpTestingController.expectOne('http://service/authentications/authentication/refresh/access-token');
      const token: SessionToken = <any>{ uuid: 'uuid' };
      req.flush(token);

      expect(result).toEqual(token);

      expect(req.request.method).toEqual('POST');
      expect(result).toEqual(token);
    });
  });
});
