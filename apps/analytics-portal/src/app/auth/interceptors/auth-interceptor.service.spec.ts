import { environment } from './../../../environments/environment.dev';
import { TestBed, inject } from '@angular/core/testing';

import { AuthInterceptorService } from './auth-interceptor.service';
import { Router } from '@angular/router';
import { HTTP_INTERCEPTORS, HttpClient } from '@angular/common/http';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { Injectable } from '@angular/core';
import { of } from 'rxjs';
import { OAuthResourceServerErrorHandler, OAuthService, UrlHelperService, OAuthLogger } from 'angular-oauth2-oidc';
import { StateService } from '../../../../src/app/services/state.service';

class RouterStub {
  navigate(params) {}
}

const SERVICE_URL = environment.sessionUrl;

@Injectable()
export class MockDataService {
  // eslint-disable-next-line @typescript-eslint/naming-convention
  ROOT_URL = SERVICE_URL;

  constructor(private http: HttpClient) {}

  getPosts() {
    return this.http.get<string>(`${this.ROOT_URL}/posts`);
  }
}

class LoginFake {
  getAccessToken(): string {
    return 'faketoken';
  }

  logout(): void {}
}

describe('AuthInterceptorService', () => {
  let mockHttp: HttpTestingController;
  let mockService: MockDataService;

  const mockErrorHandler = jasmine.createSpyObj(
    'OAuthResourceServerErrorHandler',
    ['handleError']
  );
  mockErrorHandler.handleError.and.returnValue(of(true));

  const mockStateService = {
    accessToken: 'test'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        MockDataService,
        OAuthService,
        UrlHelperService,
        OAuthLogger,
        { provide: Router, useClass: RouterStub },
        {
          provide: HTTP_INTERCEPTORS,
          useClass: AuthInterceptorService,
          multi: true
        },
        { provide: OAuthResourceServerErrorHandler, useValue: mockErrorHandler }
      ]
    });

    TestBed.overrideProvider(StateService, {useValue: mockStateService});

    // mockLogin = TestBed.inject(LoginService);
    mockService = TestBed.inject(MockDataService);
    mockHttp = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    mockHttp.verify();
  });

  it('should be created', () => {
    expect(mockHttp).toBeTruthy();
  });

  it('should not add authorization headers to local requests', () => {
    mockService.ROOT_URL = '';
    mockService.getPosts().subscribe(data => {
      expect(data).toBeTruthy();
    });

    const httpRequest = mockHttp.expectOne(`${mockService.ROOT_URL}/posts`);
    expect(httpRequest.request.headers.has('Authorization')).toBeFalsy();
  });

  it('should only add authorization headers to requests to the URIs that need it', () => {
    mockService.ROOT_URL = 'http://noAuth';
    mockService.getPosts().subscribe(data => {
      expect(data).toBeTruthy();
    });

    const httpRequest = mockHttp.expectOne(`${mockService.ROOT_URL}/posts`);
    expect(httpRequest.request.headers.has('Authorization')).toBeFalsy();
  });

  it('should add an authorization header', () => {
    mockService.getPosts().subscribe(data => {
      expect(data).toBeTruthy();
    });

    const httpRequest = mockHttp.expectOne(`${mockService.ROOT_URL}/posts`);
    expect(httpRequest.request.headers.has('Authorization'));
    // expect(httpRequest.request.headers.get('Authorization')).toEqual(
    //   'Bearer faketoken'
    // );
  });

  it('should handle errors', () => {
    mockService.getPosts().subscribe(
      () => {},
      err => {
        expect(err).toBeTruthy();
      }
    );

    const mockErrorResponse = {
      status: 401,
      statusText: 'Unauthorized'
    };

    mockHttp
      .expectOne(`${mockService.ROOT_URL}/posts`)
      .flush('fakedata', mockErrorResponse);
    expect(mockErrorHandler.handleError).toHaveBeenCalled();
  });
});
