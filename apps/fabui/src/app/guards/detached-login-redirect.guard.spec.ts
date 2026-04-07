import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { canActivateDetachedLoginRedirect } from './detached-login-redirect.guard';

describe('canActivateDetachedLoginRedirect', () => {
  let routerMock: { parseUrl: jest.Mock<UrlTree, [string]> };

  beforeEach(() => {
    routerMock = {
      parseUrl: jest.fn((url: string) => ({ toString: () => url }) as unknown as UrlTree),
    };

    TestBed.configureTestingModule({
      providers: [{ provide: Router, useValue: routerMock }],
    });

    Object.defineProperty(window, 'opener', {
      value: null,
      configurable: true,
      writable: true,
    });
    window.history.pushState({}, '', '/home');
  });

  it('should allow normal login route in primary window', () => {
    window.history.pushState({}, '', '/login');

    const result = TestBed.runInInjectionContext(() => canActivateDetachedLoginRedirect({} as any, {} as any));

    expect(result).toBe(true);
    expect(routerMock.parseUrl).not.toHaveBeenCalled();
  });

  it('should redirect detached popup login route to detached-bom', () => {
    Object.defineProperty(window, 'opener', {
      value: {} as Window,
      configurable: true,
      writable: true,
    });
    window.history.pushState({}, '', '/login');

    const result = TestBed.runInInjectionContext(() => canActivateDetachedLoginRedirect({} as any, {} as any));

    expect(routerMock.parseUrl).toHaveBeenCalledWith('/detached-bom');
    expect(result).toEqual(expect.objectContaining({ toString: expect.any(Function) }));
  });
});
