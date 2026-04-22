import { HttpErrorResponse, HttpEvent, HttpHandler, HttpRequest, HttpResponse } from '@angular/common/http';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { firstValueFrom, of, throwError } from 'rxjs';

import { AuthCallbackErrorInterceptor } from './auth-callback-error.interceptor';

describe('AuthCallbackErrorInterceptor', () => {
  const authCallbackUrl = 'https://api.example.com/authentications/v3/authentication/callback';
  const otherUrl = 'https://api.example.com/v1/projects';

  let interceptor: AuthCallbackErrorInterceptor;

  beforeEach(() => {
    interceptor = new AuthCallbackErrorInterceptor();
    sessionStorage.clear();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should set session flag and rethrow when response is 401 for auth callback endpoint', async () => {
    const setItemSpy = jest.spyOn(Storage.prototype, 'setItem');
    const request = new HttpRequest('GET', authCallbackUrl);
    const error = new HttpErrorResponse({ status: 401, url: authCallbackUrl });
    const next: HttpHandler = {
      handle: jest.fn(() => throwError(() => error)),
    };

    await expect(firstValueFrom(interceptor.intercept(request, next))).rejects.toBe(error);

    expect(next.handle).toHaveBeenCalledWith(request);
    expect(setItemSpy).toHaveBeenCalledWith('fabui.authCallback401', 'true');
  });

  it('should rethrow without setting session flag when response is not 401', async () => {
    const setItemSpy = jest.spyOn(Storage.prototype, 'setItem');
    const request = new HttpRequest('GET', authCallbackUrl);
    const error = new HttpErrorResponse({ status: 500, url: authCallbackUrl });
    const next: HttpHandler = {
      handle: jest.fn(() => throwError(() => error)),
    };

    await expect(firstValueFrom(interceptor.intercept(request, next))).rejects.toBe(error);

    expect(setItemSpy).not.toHaveBeenCalled();
  });

  it('should rethrow without setting session flag when url does not match auth callback endpoint', async () => {
    const setItemSpy = jest.spyOn(Storage.prototype, 'setItem');
    const request = new HttpRequest('GET', otherUrl);
    const error = new HttpErrorResponse({ status: 401, url: otherUrl });
    const next: HttpHandler = {
      handle: jest.fn(() => throwError(() => error)),
    };

    await expect(firstValueFrom(interceptor.intercept(request, next))).rejects.toBe(error);

    expect(setItemSpy).not.toHaveBeenCalled();
  });

  it('should pass through successful responses', async () => {
    const setItemSpy = jest.spyOn(Storage.prototype, 'setItem');
    const request = new HttpRequest('GET', otherUrl);
    const response = new HttpResponse({ status: 200, body: { ok: true } });
    const next: HttpHandler = {
      handle: jest.fn(() => of(response as HttpEvent<unknown>)),
    };

    await expect(firstValueFrom(interceptor.intercept(request, next))).resolves.toEqual(response);

    expect(setItemSpy).not.toHaveBeenCalled();
  });
});
