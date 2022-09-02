/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';

import { CacheInterceptor } from './cache-interceptor';
import { HttpRequest, HttpHandler, HttpEvent, HttpResponse } from '@angular/common/http';
import { of } from 'rxjs';
import { CacheService } from '@hcworkspace/teklamep/shared/cache-db';

describe('CacheInterceptorService', () => {
  let interceptor: CacheInterceptor;
  let service: CacheService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    interceptor = TestBed.inject(CacheInterceptor);
    service = TestBed.inject(CacheService);
  });
  afterEach(() => TestBed.resetTestingModule());

  it('should be created', () => {
    expect(interceptor).toBeTruthy();
  });

  // fit('should add to the cache', async () => {
  //   const mockHttpEvent: HttpEvent<any> = new HttpResponse();
  //   const testViewName = 'testViewName';
  //   const req: HttpRequest<any> = new HttpRequest('GET', `http://mock.com/ComponentViews?viewName=${testViewName}`);
  //   let next: HttpHandler;
  //   next = {
  //     handle: () => of(),
  //   };

  //   const expectedResult = of(mockHttpEvent);
  //   const responseBody = 'body';
  //   spyOn(next, 'handle').and.returnValue(expectedResult);
  //   spyOn(service, 'getItem').and.returnValue(
  //     new Promise((resolve, reject) => {
  //       setTimeout(() => {
  //         resolve(undefined);
  //       }, 300);
  //     })
  //   );
  //   spyOn(service, 'addItem');

  //   const result = await interceptor.intercept(req, next).toPromise();
  //   expect(next.handle).toHaveBeenCalledTimes(0);
  //   expect(service.getItem).toHaveBeenCalledWith(`http://mock.com/ComponentViews?viewName=${testViewName}null`);
  //   expect(service.addItem).toHaveBeenCalledTimes(0);
  //   expect((result as any).status).toEqual(200);
  //   expect((result as any).body).toEqual(responseBody);
  // });
  [{ urlPart: 'ComponentViews?viewName' }, { urlPart: 'Components?' }, { urlPart: 'ProductClassifications' }].forEach(
    (args) => {
      it('should get from cache', async () => {
        const mockHttpEvent: HttpEvent<any> = new HttpResponse();
        const testViewName = 'testViewName';
        const req: HttpRequest<any> = new HttpRequest('GET', `http://mock.com/${args.urlPart}=${testViewName}`);
        let next: HttpHandler;
        next = {
          handle: () => of(),
        };

        const expectedResult = of(mockHttpEvent);
        const responseBody = 'body';
        spyOn(next, 'handle').and.returnValue(expectedResult);
        spyOn(service, 'getItem').and.returnValue(Promise.resolve({ key: 'key', responseBody }));
        spyOn(service, 'addItem');

        const result = await interceptor.intercept(req, next).toPromise();
        expect(next.handle).toHaveBeenCalledTimes(0);
        expect(service.getItem).toHaveBeenCalledWith(`http://mock.com/${args.urlPart}=${testViewName}null`);
        expect(service.addItem).toHaveBeenCalledTimes(0);
        expect((result as any).status).toEqual(200);
        expect((result as any).body).toEqual(responseBody);
      });
    }
  );

  it('should not add to the cache', async () => {
    const mockHttpEvent: HttpEvent<any> = undefined;
    const testViewName = 'testViewName';
    const req: HttpRequest<any> = new HttpRequest('GET', `http://mock.com/?viewName=${testViewName}`);
    let next: HttpHandler;
    next = {
      handle: () => of(),
    };

    const expectedResult = of(mockHttpEvent);

    spyOn(next, 'handle').and.returnValue(expectedResult);
    spyOn(service, 'getItem');

    const result = await interceptor.intercept(req, next).toPromise();
    expect(next.handle).toHaveBeenCalledWith(req);
    expect(service.getItem).toHaveBeenCalledTimes(0);
    expect(next.handle).toHaveBeenCalledTimes(1);
    expect(result).toEqual(mockHttpEvent);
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
  });
});
