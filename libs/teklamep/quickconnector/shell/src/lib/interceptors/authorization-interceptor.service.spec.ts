/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';

import { AuthorizationInterceptor } from './authorization-interceptor.service';
import { HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { of } from 'rxjs';
import { UserConfig } from '../user-config/user-config';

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

  // Will be fixed in MEPTEK-8797
  // it('should add the authorization Bearer token', () => {
  //   const mockToken = 'testToken';
  //   const mockHttpEvent: HttpEvent<any> = undefined;
  //   const req: HttpRequest<any> = new HttpRequest('GET', '');
  //   let next: HttpHandler;
  //   next = {
  //     handle: () => of(),
  //   };
  //   const expectedResult = of(mockHttpEvent);
  //   const expectedCallParameter = req.clone({ headers: req.headers.set('Authorization', `Bearer ${mockToken}`) });

  //   spyOnProperty(UserConfig, 'GetAccessToken').and.returnValue(mockToken);
  //   spyOn(next, 'handle').and.returnValue(expectedResult);
    
  //   const result = interceptor.intercept(req, next);
  //   expect(next.handle).toHaveBeenCalledWith(expectedCallParameter);
  //   expect(result).toEqual(expectedResult);
  // });

  it('should not add the authorization Bearer token', () => {
    const mockHttpEvent: HttpEvent<any> = undefined;
    const req: HttpRequest<any> = new HttpRequest('GET', '');
    let next: HttpHandler;
    next = {
      handle: () => of(),
    };
    const expectedResult = of(mockHttpEvent);

    spyOnProperty(UserConfig, 'GetAccessToken').and.returnValue(undefined);
    spyOn(next, 'handle').and.returnValue(expectedResult);

    const result = interceptor.intercept(req, next);
    expect(next.handle).toHaveBeenCalledWith(req);
    expect(result).toEqual(expectedResult);
  });
});
