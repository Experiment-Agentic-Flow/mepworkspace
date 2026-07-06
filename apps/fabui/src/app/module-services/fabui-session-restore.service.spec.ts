import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { FabuiSessionRestoreService } from './fabui-session-restore.service';

const SESSION_STORAGE_KEY = 'fabui_session_token';
const SESSION_TOKEN_HANDOFF_STORAGE_KEY = 'fabui_session_token_handoff';

describe('FabuiSessionRestoreService', () => {
  const createToken = (expires: string): SessionToken =>
    ({
      uuid: 'token-1',
      expires,
      accessToken: 'access-token',
      name: 'Test User',
      ownerCode: 'owner',
      profileCode: 'profile',
      profileType: 'type',
    }) as unknown as SessionToken;

  beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
    jest.restoreAllMocks();
    Object.defineProperty(window, 'opener', {
      value: null,
      configurable: true,
      writable: true,
    });
  });

  it('should preserve token on startup', () => {
    const token = createToken('2099-01-01T00:00:00.000Z');
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(token));

    const service = new FabuiSessionRestoreService();

    expect(sessionStorage.getItem(SESSION_STORAGE_KEY)).toBe(JSON.stringify(token));

    expect(service.restoreSessionToken()).toEqual(token);
    expect(service.getRestoredSessionValidationStatus()).toBe('pending');
  });

  it('should restore token from sessionStorage', () => {
    const token = createToken('2099-01-01T00:00:00.000Z');
    const service = new FabuiSessionRestoreService();
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(token));

    expect(service.restoreSessionToken()).toEqual(token);
    expect(service.getRestoredSessionValidationStatus()).toBe('pending');
  });

  it('should copy token from opener when local sessionStorage is empty', () => {
    const token = createToken('2099-01-01T00:00:00.000Z');
    Object.defineProperty(window, 'opener', {
      value: {
        sessionStorage: {
          getItem: jest.fn().mockReturnValue(JSON.stringify(token)),
        },
      },
      configurable: true,
      writable: true,
    });

    const service = new FabuiSessionRestoreService();

    expect(service.restoreSessionToken()).toEqual(token);
    expect(sessionStorage.getItem(SESSION_STORAGE_KEY)).toBe(JSON.stringify(token));
  });

  it('should restore token from localStorage handoff when opener is unavailable', () => {
    const token = createToken('2099-01-01T00:00:00.000Z');
    const handoffPayload = JSON.stringify({ token: JSON.stringify(token), createdAt: Date.now() });
    jest.spyOn(localStorage, 'getItem').mockImplementation((key: string) => {
      if (key === SESSION_TOKEN_HANDOFF_STORAGE_KEY) {
        return handoffPayload;
      }

      return sessionStorage.getItem(key);
    });
    jest.spyOn(localStorage, 'removeItem').mockImplementation(() => undefined);

    const service = new FabuiSessionRestoreService();

    expect(service.restoreSessionToken()).toEqual(token);
    expect(sessionStorage.getItem(SESSION_STORAGE_KEY)).toBe(JSON.stringify(token));
    expect(localStorage.removeItem).toHaveBeenCalledWith(SESSION_TOKEN_HANDOFF_STORAGE_KEY);
  });

  it('should ignore expired localStorage handoff token', () => {
    const token = createToken('2099-01-01T00:00:00.000Z');
    const handoffPayload = JSON.stringify({ token: JSON.stringify(token), createdAt: Date.now() - 60000 });
    jest.spyOn(localStorage, 'getItem').mockImplementation((key: string) => {
      if (key === SESSION_TOKEN_HANDOFF_STORAGE_KEY) {
        return handoffPayload;
      }

      return sessionStorage.getItem(key);
    });
    jest.spyOn(localStorage, 'removeItem').mockImplementation(() => undefined);

    const service = new FabuiSessionRestoreService();

    expect(service.restoreSessionToken()).toBeNull();
    expect(sessionStorage.getItem(SESSION_STORAGE_KEY)).toBeNull();
    expect(localStorage.removeItem).toHaveBeenCalledWith(SESSION_TOKEN_HANDOFF_STORAGE_KEY);
  });

  it('should return null and clear token when expired', () => {
    const expiredToken = createToken('2000-01-01T00:00:00.000Z');
    const service = new FabuiSessionRestoreService();
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(expiredToken));

    expect(service.restoreSessionToken()).toBeNull();
    expect(sessionStorage.getItem(SESSION_STORAGE_KEY)).toBeNull();
    expect(service.getRestoredSessionValidationStatus()).toBe('not-required');
  });

  it('should clear token explicitly', () => {
    const token = createToken('2099-01-01T00:00:00.000Z');
    const service = new FabuiSessionRestoreService();
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(token));

    service.clearSessionToken();

    expect(sessionStorage.getItem(SESSION_STORAGE_KEY)).toBeNull();
    expect(service.getRestoredSessionValidationStatus()).toBe('not-required');
  });

  it('should mark restored session validation status to valid', () => {
    const service = new FabuiSessionRestoreService();

    service.markRestoredSessionValidationValid();

    expect(service.getRestoredSessionValidationStatus()).toBe('valid');
  });

  it('should mark restored session validation status to invalid', () => {
    const service = new FabuiSessionRestoreService();

    service.markRestoredSessionValidationInvalid();

    expect(service.getRestoredSessionValidationStatus()).toBe('invalid');
  });

  describe('cancelPendingOrInvalidRestoreValidation', () => {
    it('should reset status to not-required when pending', () => {
      const token = createToken('2099-01-01T00:00:00.000Z');
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(token));
      const service = new FabuiSessionRestoreService();
      service.restoreSessionToken(); // sets status to 'pending'

      service.cancelPendingOrInvalidRestoreValidation();

      expect(service.getRestoredSessionValidationStatus()).toBe('not-required');
    });

    it('should reset status to not-required when invalid', () => {
      const service = new FabuiSessionRestoreService();
      service.markRestoredSessionValidationInvalid();

      service.cancelPendingOrInvalidRestoreValidation();

      expect(service.getRestoredSessionValidationStatus()).toBe('not-required');
    });

    it('should be a no-op when status is valid', () => {
      const service = new FabuiSessionRestoreService();
      service.markRestoredSessionValidationValid();

      service.cancelPendingOrInvalidRestoreValidation();

      expect(service.getRestoredSessionValidationStatus()).toBe('valid');
    });

    it('should be a no-op when status is already not-required', () => {
      const service = new FabuiSessionRestoreService();

      service.cancelPendingOrInvalidRestoreValidation();

      expect(service.getRestoredSessionValidationStatus()).toBe('not-required');
    });
  });
});
