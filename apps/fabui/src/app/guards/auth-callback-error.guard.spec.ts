import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { canActivateApiErrorForAuthCallback } from './auth-callback-error.guard';

const AUTH_CALLBACK_ERROR_FLAG = 'fabui.authCallback401';

describe('canActivateApiErrorForAuthCallback', () => {
  let routerMock: { parseUrl: jest.MockedFunction<(url: string) => UrlTree> };

  beforeEach(() => {
    sessionStorage.clear();

    routerMock = {
      parseUrl: jest.fn((url: string) => ({ toString: () => url }) as unknown as UrlTree),
    };

    TestBed.configureTestingModule({
      providers: [{ provide: Router, useValue: routerMock }],
    });
  });

  it('should allow activation when callback error flag is missing', () => {
    const removeItemSpy = jest.spyOn(Storage.prototype, 'removeItem');

    const result = TestBed.runInInjectionContext(() => canActivateApiErrorForAuthCallback({} as any, {} as any));

    expect(result).toBe(true);
    expect(removeItemSpy).not.toHaveBeenCalled();
    expect(routerMock.parseUrl).not.toHaveBeenCalled();
  });

  it('should allow activation when callback error flag is not true', () => {
    sessionStorage.setItem(AUTH_CALLBACK_ERROR_FLAG, 'false');
    const removeItemSpy = jest.spyOn(Storage.prototype, 'removeItem');

    const result = TestBed.runInInjectionContext(() => canActivateApiErrorForAuthCallback({} as any, {} as any));

    expect(result).toBe(true);
    expect(removeItemSpy).not.toHaveBeenCalled();
    expect(routerMock.parseUrl).not.toHaveBeenCalled();
  });

  it('should clear flag and redirect to login when callback error flag is true', () => {
    sessionStorage.setItem(AUTH_CALLBACK_ERROR_FLAG, 'true');
    const removeItemSpy = jest.spyOn(Storage.prototype, 'removeItem');

    const result = TestBed.runInInjectionContext(() => canActivateApiErrorForAuthCallback({} as any, {} as any));

    expect(removeItemSpy).toHaveBeenCalledWith(AUTH_CALLBACK_ERROR_FLAG);
    expect(routerMock.parseUrl).toHaveBeenCalledWith('/login');
    expect(result).toEqual(expect.objectContaining({ toString: expect.any(Function) }));
  });
});
