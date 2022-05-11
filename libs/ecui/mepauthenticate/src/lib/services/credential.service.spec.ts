import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { MepCredentialService } from './credential.service';
import { MepAuthConfigService } from '../config/MepAuthConfigService';
import { MepAuthConfig } from '../config/MepAuthConfig';
import { SessionToken } from '@hcworkspace/ecui/twine-persist';

describe('CredentialService', () => {

  beforeEach(() => TestBed.configureTestingModule({
    imports: [HttpClientTestingModule],
    providers: [MepCredentialService,
      {provide: MepAuthConfigService, useValue: {}}
    ]
  }));

  it('should be created', () => {
    const service: MepCredentialService = TestBed.get(MepCredentialService);
    expect(service).toBeTruthy();
  });

  describe('log in via tpass', () => {
    it('should log in', (() => {

      const configStub: MepAuthConfig  = TestBed.get(MepAuthConfigService);
      configStub.authenticationURI = "http://service/authorizations";

      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const credService = TestBed.get(MepCredentialService);

      credService.loginAuthViaTpass('code', 'product').subscribe( _ => { });

      const req = httpTestingController.expectOne('http://service/authorizations/authentication/code/product');
      expect(req.request.method).toEqual('POST');

      const token : SessionToken = <any> {uuid: 'uuid'};
      req.flush(token);
    }));

    it('should login and error', () => {
      const configStub: MepAuthConfig  = TestBed.get(MepAuthConfigService);
      configStub.authenticationURI = "http://service/authorizations";

      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const credService = TestBed.get(MepCredentialService);

      credService.loginAuthViaTpass('code', 'product').subscribe( _ => { });

      const req = httpTestingController.expectOne('http://service/authorizations/authentication/code/product').error(new ErrorEvent('network error'));
      expect(req).toBeFalsy();
    })
  });

  describe('is the session valid', () => {
    it('should check session', () => {
      const configStub: MepAuthConfig  = TestBed.get(MepAuthConfigService);
      configStub.authorizationURI = "http://service/authorizations";

      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const credService = TestBed.get(MepCredentialService);

      credService.isSessionValid().subscribe( _ => {});
      const req = httpTestingController.expectOne('http://service/authorizations/session');
      expect(req.request.method).toEqual('GET');

    });

    it('should error on session check', () => {
      const configStub: MepAuthConfig  = TestBed.get(MepAuthConfigService);
      configStub.authorizationURI = "http://service/authorizations";

      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const credService = TestBed.get(MepCredentialService);

      credService.isSessionValid().subscribe( _ => {});
      const req = httpTestingController.expectOne('http://service/authorizations/session').error(new ErrorEvent('network error'));
      expect(req).toBeFalsy();

    })
  });

  describe('it should log out', () => {
    it('should log out', () => {
      const configStub: MepAuthConfig  = TestBed.get(MepAuthConfigService);
      configStub.authenticationURI = "http://service/authorizations";

      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const credService = TestBed.get(MepCredentialService);

      credService.logout('foobar').subscribe( _ => {});
      const req = httpTestingController.expectOne('http://service/authorizations/authentication/foobar');
      expect(req.request.method).toEqual('DELETE');

    });

    it('should hit an error logging out', () => {
      const configStub: MepAuthConfig  = TestBed.get(MepAuthConfigService);
      configStub.authenticationURI = "http://service/authorizations";

      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const credService = TestBed.get(MepCredentialService);

      const mockErrorResponse = { status: 400, statusText: 'Bad Request' };

      credService.logout('foobar').subscribe( _ => {});
      const req = httpTestingController.expectOne('http://service/authorizations/authentication/foobar').error(new ErrorEvent('network error'));
      expect(req).toBeFalsy();
    })
  });

  describe('refreshToken', () => {
    it('should get a new session token for the provided access token being refreshed', () => {
      const configStub: MepAuthConfig  = TestBed.get(MepAuthConfigService);
      configStub.authenticationURI = "http://service/authentications";

      const credService = TestBed.inject(MepCredentialService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      let result;
      credService.refreshToken('access-token').subscribe(response => result =  response);
      const req = httpTestingController.expectOne('http://service/authentications/authentication/refresh/access-token');
      const token: SessionToken = <any>{ uuid: 'uuid' };
      req.flush(token);

      expect(result).toEqual(token);

      expect(req.request.method).toEqual('POST');
      expect(result).toEqual(token);
    });
  });
});
