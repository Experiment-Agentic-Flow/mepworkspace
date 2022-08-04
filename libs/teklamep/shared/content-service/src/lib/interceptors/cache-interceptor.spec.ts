/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';

import { CacheInterceptor } from './cache-interceptor';
import { HttpRequest, HttpHandler, HttpEvent, HttpResponse } from '@angular/common/http';
import { of } from 'rxjs';

describe('AuthorizationInterceptorService', () => {
  let interceptor: CacheInterceptor;
  beforeEach(() => {
    TestBed.configureTestingModule({});
    interceptor = TestBed.inject(CacheInterceptor);
  });
  afterEach(() => TestBed.resetTestingModule());

  it('should be created', () => {
    expect(interceptor).toBeTruthy();
  });

  it('should add to the cache', async () => {
    const mockHttpEvent: HttpEvent<any> = new HttpResponse();
    const testViewName = 'testViewName';
    const req: HttpRequest<any> = new HttpRequest('GET', `http://mock.com/ComponentViews?viewName=${testViewName}`);
    let next: HttpHandler;
    next = {
      handle: () => of(),
    };

    const expectedResult = of(mockHttpEvent);

    spyOn(next, 'handle').and.returnValue(expectedResult);

    const result = await interceptor.intercept(req, next).toPromise();
    expect(next.handle).toHaveBeenCalledWith(req);
    expect(next.handle).toHaveBeenCalledTimes(1);
    expect(result).toEqual(mockHttpEvent);
    expect((interceptor as any).cache[testViewName]).toEqual(mockHttpEvent);

    const result2 = await interceptor.intercept(req, next).toPromise();
    expect(next.handle).toHaveBeenCalledWith(req);
    expect(next.handle).toHaveBeenCalledTimes(1);
    expect(result2).toEqual(mockHttpEvent);
    expect((interceptor as any).cache[testViewName]).toEqual(mockHttpEvent);
  });

  it('should not add to the cache', async () => {
    const mockHttpEvent: HttpEvent<any> = undefined;
    const testViewName = 'testViewName';
    const req: HttpRequest<any> = new HttpRequest('GET', `http://mock.com/ComponentViews?viewName=${testViewName}`);
    let next: HttpHandler;
    next = {
      handle: () => of(),
    };

    const expectedResult = of(mockHttpEvent);

    spyOn(next, 'handle').and.returnValue(expectedResult);

    const result = await interceptor.intercept(req, next).toPromise();
    expect(next.handle).toHaveBeenCalledWith(req);
    expect(next.handle).toHaveBeenCalledTimes(1);
    expect(result).toEqual(mockHttpEvent);
    expect((interceptor as any).cache[testViewName]).toEqual(undefined);
  });

  it('should get intercepted', async () => {
    const mockHttpEvent: HttpEvent<any> = new HttpResponse();
    const req: HttpRequest<any> = new HttpRequest('GET', 'http://test.trimbleplatform.com/');
    const clonedReq = req.clone({
      setHeaders: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Pragma: 'no-cache',
        Expires: '-1',
      },
    });
    let next: HttpHandler;
    next = {
      handle: () => of(),
    };

    const expectedResult = of(mockHttpEvent);

    spyOn(next, 'handle').and.returnValue(expectedResult);

    const result = await interceptor.intercept(req, next).toPromise();
    expect(next.handle).toHaveBeenCalledWith(clonedReq);
    expect(next.handle).toHaveBeenCalledTimes(1);
    expect(result).toEqual(mockHttpEvent);
  });

  it('should not get intercepted', async () => {
    const mockHttpEvent: HttpEvent<any> = new HttpResponse();
    const req: HttpRequest<any> = new HttpRequest('GET', 'http://mock.com/');
    let next: HttpHandler;
    next = {
      handle: () => of(),
    };

    const expectedResult = of(mockHttpEvent);

    spyOn(next, 'handle').and.returnValue(expectedResult);

    const result = await interceptor.intercept(req, next).toPromise();
    expect(next.handle).toHaveBeenCalledWith(req);
    expect(next.handle).toHaveBeenCalledTimes(1);
    expect(result).toEqual(mockHttpEvent);
    expect((interceptor as any).cache).toEqual({});
  });
});
