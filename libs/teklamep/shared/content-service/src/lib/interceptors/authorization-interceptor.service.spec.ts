/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';

import { AuthorizationInterceptor } from './authorization-interceptor.service';
import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { of, throwError } from 'rxjs';

describe('AuthorizationInterceptorService', () => {
  let interceptor: AuthorizationInterceptor;
  beforeEach(() => {
    TestBed.configureTestingModule({});
    interceptor = TestBed.inject(AuthorizationInterceptor);
  });
  afterEach(() => TestBed.resetTestingModule());

  it('should be created', () => {
    expect(interceptor).toBeTruthy();
  });

  it('should add the authorization Bearer token', () => {
    const mockToken = 'testToken';
    const mockHttpEvent: HttpEvent<any> = undefined;
    const req: HttpRequest<any> = new HttpRequest('GET', 'trimble');
    let next: HttpHandler;
    next = {
      handle: () => of(),
    };
    const expectedResult = of(mockHttpEvent);
    const expectedCallParameter = req.clone({ headers: req.headers.set('Authorization', `Bearer ${mockToken}`) });

    spyOnProperty(UserConfig, 'AccessToken').and.returnValue(mockToken);
    spyOn(next, 'handle').and.returnValue(expectedResult);

    const result = interceptor.intercept(req, next);
    expect(next.handle).toHaveBeenCalledWith(expectedCallParameter);
    expect(result).toEqual(expectedResult);
  });

  it('should throw error', () => {
    const req: HttpRequest<any> = new HttpRequest('GET', 'trimble');
    let next: HttpHandler;
    next = {
      handle: () => of(),
    };

    spyOn(next, 'handle');

    interceptor.intercept(req, next);
    expect(next.handle).toHaveBeenCalledTimes(0);
  });

  it('should not add the authorization Bearer token', () => {
    const mockHttpEvent: HttpEvent<any> = undefined;
    const req: HttpRequest<any> = new HttpRequest('GET', '');
    let next: HttpHandler;
    next = {
      handle: () => of(),
    };
    const expectedResult = of(mockHttpEvent);

    spyOnProperty(UserConfig, 'AccessToken').and.returnValue(undefined);
    spyOn(next, 'handle').and.returnValue(expectedResult);

    const result = interceptor.intercept(req, next);
    expect(next.handle).toHaveBeenCalledWith(req);
    expect(result).toEqual(expectedResult);
  });
});
