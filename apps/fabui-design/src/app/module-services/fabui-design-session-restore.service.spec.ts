import { SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { FabuiDesignSessionRestoreService } from './fabui-design-session-restore.service';

const SESSION_STORAGE_KEY = 'fabui-design_session_token';

describe('FabuiDesignSessionRestoreService', () => {
  const setNavigationType = (type: 'navigate' | 'reload') => {
    Object.defineProperty(performance, 'getEntriesByType', {
      value: jest.fn().mockReturnValue([{ type } as PerformanceNavigationTiming]),
      configurable: true,
      writable: true,
    });
  };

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
    jest.restoreAllMocks();
    setNavigationType('reload');
    Object.defineProperty(window, 'opener', {
      value: null,
      configurable: true,
      writable: true,
    });
  });

  afterEach(() => {
    sessionStorage.clear();
  });

  it('should clear token on startup when navigation type is not reload', () => {
    const token = createToken('2099-01-01T00:00:00.000Z');
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(token));
    setNavigationType('navigate');

    new FabuiDesignSessionRestoreService();

    expect(sessionStorage.getItem(SESSION_STORAGE_KEY)).toBeNull();
  });

  it('should keep token on startup when navigation type is reload', () => {
    const token = createToken('2099-01-01T00:00:00.000Z');
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(token));
    setNavigationType('reload');

    const service = new FabuiDesignSessionRestoreService();

    expect(service.restoreSessionToken()).toEqual(token);
  });

  it('should restore token from sessionStorage', () => {
    const token = createToken('2099-01-01T00:00:00.000Z');
    setNavigationType('reload');
    const service = new FabuiDesignSessionRestoreService();
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(token));

    expect(service.restoreSessionToken()).toEqual(token);
  });

  it('should copy token from opener when local sessionStorage is empty', () => {
    const token = createToken('2099-01-01T00:00:00.000Z');
    setNavigationType('reload');
    Object.defineProperty(window, 'opener', {
      value: {
        sessionStorage: {
          getItem: jest.fn().mockReturnValue(JSON.stringify(token)),
        },
      },
      configurable: true,
      writable: true,
    });

    const service = new FabuiDesignSessionRestoreService();

    expect(service.restoreSessionToken()).toEqual(token);
    expect(sessionStorage.getItem(SESSION_STORAGE_KEY)).toBe(JSON.stringify(token));
  });

  it('should return null when opener access throws', () => {
    setNavigationType('reload');
    Object.defineProperty(window, 'opener', {
      value: {
        sessionStorage: {
          getItem: jest.fn().mockImplementation(() => {
            throw new Error('cross-origin blocked');
          }),
        },
      },
      configurable: true,
      writable: true,
    });

    const service = new FabuiDesignSessionRestoreService();

    expect(service.restoreSessionToken()).toBeNull();
  });

  it('should return null and clear token when expired', () => {
    const expiredToken = createToken('2000-01-01T00:00:00.000Z');
    setNavigationType('reload');
    const service = new FabuiDesignSessionRestoreService();
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(expiredToken));

    expect(service.restoreSessionToken()).toBeNull();
    expect(sessionStorage.getItem(SESSION_STORAGE_KEY)).toBeNull();
  });

  it('should return token when expires is not set', () => {
    const token = { uuid: 'token-1', accessToken: 'access-token' } as unknown as SessionToken;
    setNavigationType('reload');
    const service = new FabuiDesignSessionRestoreService();
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(token));

    expect(service.restoreSessionToken()).toEqual(token);
  });

  it('should return null gracefully when sessionStorage contains invalid JSON', () => {
    setNavigationType('reload');
    const service = new FabuiDesignSessionRestoreService();
    sessionStorage.setItem(SESSION_STORAGE_KEY, 'not-valid-json{{{');

    expect(service.restoreSessionToken()).toBeNull();
  });

  it('should clear token explicitly', () => {
    const token = createToken('2099-01-01T00:00:00.000Z');
    setNavigationType('reload');
    const service = new FabuiDesignSessionRestoreService();
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(token));

    service.clearSessionToken();

    expect(sessionStorage.getItem(SESSION_STORAGE_KEY)).toBeNull();
  });

  it('should save token to sessionStorage', () => {
    const token = createToken('2099-01-01T00:00:00.000Z');
    setNavigationType('reload');
    const service = new FabuiDesignSessionRestoreService();

    service.saveSessionToken(token);

    expect(sessionStorage.getItem(SESSION_STORAGE_KEY)).toBe(JSON.stringify(token));
  });

  it('should return null when sessionStorage is empty', () => {
    setNavigationType('reload');
    const service = new FabuiDesignSessionRestoreService();

    expect(service.restoreSessionToken()).toBeNull();
  });
});
