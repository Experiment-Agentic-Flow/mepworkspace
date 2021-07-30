/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { HttpHandler, HttpRequest } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';

import { HttpInterceptorService } from './http-interceptor.service';
import { TokenProvider } from './token.provider';

describe('HttpInterceptorService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('intercept should add bearer token', () => {
    // Arrange
    const tokenProvider = new TokenProviderMock();
    const httpInterceptor = new HttpInterceptorService(tokenProvider);
    const handlerMock = new HttpHandlerMock();
    const expectedToken = 'tokenA';
    spyOn(tokenProvider, 'getToken').and.returnValue(expectedToken);
    const dummyRequest: HttpRequest<any> = new HttpRequest<any>('GET', 'url');
    let actual: HttpRequest<any> = null;
    spyOn(handlerMock, 'handle').and.callFake((request) => {
      actual = request;
      return null;
    });

    // Act
    httpInterceptor.intercept(dummyRequest, handlerMock);

    // Assert
    expect(actual.headers.get('Authorization')).toBe('Bearer ' + expectedToken);
  });
});

class TokenProviderMock implements TokenProvider {
  public getToken(): string {
    throw new Error('Method not implemented.');
  }
}

class HttpHandlerMock implements HttpHandler {
  handle(req: HttpRequest<any>): import('rxjs').Observable<import('@angular/common/http').HttpEvent<any>> {
    throw new Error('Method not implemented.');
  }
}
