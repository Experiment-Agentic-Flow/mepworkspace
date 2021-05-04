import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { MepAuthenticateDataAccessConfig } from '../config/mep-authenticate-data-access.config';
import { MepCredentialService } from './mep-credential.service';
import { SessionToken } from '../models/session-token.model';

describe('MepCredentialService', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [MepCredentialService, { provide: MepAuthenticateDataAccessConfig, useValue: {} }],
    })
  );

  it('should be created', () => {
    const service: MepCredentialService = TestBed.inject(MepCredentialService);
    expect(service).toBeTruthy();
  });

  describe('log in via tpass', () => {
    it('should log in', () => {
      const configStub = TestBed.inject(MepAuthenticateDataAccessConfig);
      configStub.authenticationURI = 'http://service/authorizations';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const credService = TestBed.inject(MepCredentialService);

      credService.loginAuthViaTpass('code', 'product').subscribe((_) => { });

      const req = httpTestingController.expectOne('http://service/authorizations/authentication/code/product');
      expect(req.request.method).toEqual('POST');

      const token: SessionToken = <any>{ uuid: 'uuid' };
      req.flush(token);
    });

    it('should login and error', () => {
      const configStub = TestBed.inject(MepAuthenticateDataAccessConfig);
      configStub.authenticationURI = 'http://service/authorizations';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const credService = TestBed.inject(MepCredentialService);

      credService.loginAuthViaTpass('code', 'product').subscribe((_) => { });

      const req = httpTestingController
        .expectOne('http://service/authorizations/authentication/code/product')
        .error(new ErrorEvent('network error'));
      expect(req).toBeFalsy();
    });
  });

  describe('is the session valid', () => {
    it('should check session', () => {
      const configStub = TestBed.inject(MepAuthenticateDataAccessConfig);
      configStub.authorizationURI = 'http://service/authorizations';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const credService = TestBed.inject(MepCredentialService);

      credService.isSessionValid().subscribe((_) => { });
      const req = httpTestingController.expectOne('http://service/authorizations/session');
      expect(req.request.method).toEqual('GET');
    });

    it('should error on session check', () => {
      const configStub = TestBed.inject(MepAuthenticateDataAccessConfig);
      configStub.authorizationURI = 'http://service/authorizations';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const credService = TestBed.inject(MepCredentialService);

      credService.isSessionValid().subscribe((_) => { });
      const req = httpTestingController
        .expectOne('http://service/authorizations/session')
        .error(new ErrorEvent('network error'));
      expect(req).toBeFalsy();
    });
  });

  describe('it should log out', () => {
    it('should log out', () => {
      const configStub = TestBed.inject(MepAuthenticateDataAccessConfig);
      configStub.authenticationURI = 'http://service/authorizations';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const credService = TestBed.inject(MepCredentialService);

      credService.logout('foobar').subscribe((_) => { });
      const req = httpTestingController.expectOne('http://service/authorizations/authentication/foobar');
      expect(req.request.method).toEqual('DELETE');
    });

    it('should hit an error logging out', () => {
      const configStub = TestBed.inject(MepAuthenticateDataAccessConfig);
      configStub.authenticationURI = 'http://service/authorizations';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const credService = TestBed.inject(MepCredentialService);

      const mockErrorResponse = { status: 400, statusText: 'Bad Request' };

      credService.logout('foobar').subscribe((_) => { });
      const req = httpTestingController
        .expectOne('http://service/authorizations/authentication/foobar')
        .error(new ErrorEvent('network error'));
      expect(req).toBeFalsy();
    });
  });
});
