import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { canActivateApiErrorForAuthCallback } from './auth-callback-error.guard';

const AUTH_CALLBACK_ERROR_FLAG = 'fabui.authCallback401';

describe('canActivateApiErrorForAuthCallback', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    sessionStorage.clear();
    TestBed.configureTestingModule({});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should allow activation when callback error flag is missing', () => {
    const result = TestBed.runInInjectionContext(() => canActivateApiErrorForAuthCallback({} as any, {} as any));

    expect(result).toBe(true);
  });

  it('should allow activation when callback error flag is not true', () => {
    sessionStorage.setItem(AUTH_CALLBACK_ERROR_FLAG, 'false');

    const result = TestBed.runInInjectionContext(() => canActivateApiErrorForAuthCallback({} as any, {} as any));

    expect(result).toBe(true);
  });

  it('should clear flag and navigate to login via full browser navigation when callback error flag is true', () => {
    sessionStorage.setItem(AUTH_CALLBACK_ERROR_FLAG, 'true');
    // Suppress the jsdom "Not implemented: navigation" warning produced by window.location.href
    jest.spyOn(console, 'error').mockImplementation(() => {});

    const result = TestBed.runInInjectionContext(() => canActivateApiErrorForAuthCallback({} as any, {} as any));

    // Flag must be cleared before the full-page navigation fires
    expect(sessionStorage.getItem(AUTH_CALLBACK_ERROR_FLAG)).toBeNull();
    // Return false so Angular cancels its in-app navigation (full-page nav takes over)
    expect(result).toBe(false);
  });
});
