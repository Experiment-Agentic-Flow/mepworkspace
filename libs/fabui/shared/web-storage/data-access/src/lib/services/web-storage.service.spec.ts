import { TestBed } from '@angular/core/testing';
import { WebStorageBehavior, WebStorageContext, WEB_STORAGE_SCOPE } from '@hcworkspace/fabui/shared/web-storage/models';
import { WebStorageDataAccessConfig } from '../config/web-storage.config';
import { WebStorageService } from './web-storage.service';
import { WebStorageIdentityService } from './web-storage-identity.service';

type StorageMock = Storage & {
  __setStoreValue?: (key: string, value: string) => void;
};

const createStorageMock = (): StorageMock => {
  let store: Record<string, string> = {};

  const storage: StorageMock = {
    getItem: jest.fn((key: string) => (key in store ? store[key] : null)),
    setItem: jest.fn((key: string, value: string) => {
      store[key] = String(value);
    }),
    removeItem: jest.fn((key: string) => {
      delete store[key];
    }),
    clear: jest.fn(() => {
      store = {};
    }),
    key: jest.fn((index: number) => Object.keys(store)[index] ?? null),
    get length() {
      return Object.keys(store).length;
    },
    __setStoreValue: (key: string, value: string) => {
      store[key] = value;
    },
  } as StorageMock;

  return storage;
};

describe('WebStorageService', () => {
  let service: WebStorageService;
  let sessionStorageMock: StorageMock;
  let localStorageMock: StorageMock;
  let storageHandler: ((event: StorageEvent) => void) | undefined;

  const fireStorageEvent = (
    overrides: Partial<{ key: string | null; newValue: string | null; storageArea: Storage | null }> = {}
  ): void => {
    storageHandler!({
      storageArea: localStorageMock,
      key: null,
      newValue: null,
      ...overrides,
    } as unknown as StorageEvent);
  };

  const sessionContext: WebStorageContext<{ search: string }> = {
    key: 'session-key',
    behavior: WebStorageBehavior.Session,
  };

  const localContext: WebStorageContext<{ page: number }> = {
    key: 'local-key',
    behavior: WebStorageBehavior.Local,
  };

  const hybridContext: WebStorageContext<{ name: string }> = {
    key: 'hybrid-key',
    behavior: WebStorageBehavior.Hybrid,
  };

  beforeEach(() => {
    sessionStorageMock = createStorageMock();
    localStorageMock = createStorageMock();

    Object.defineProperty(window, 'sessionStorage', {
      value: sessionStorageMock,
      configurable: true,
    });

    Object.defineProperty(window, 'localStorage', {
      value: localStorageMock,
      configurable: true,
    });

    TestBed.configureTestingModule({
      providers: [
        WebStorageService,
        {
          provide: WebStorageDataAccessConfig,
          useValue: { keyPrefix: 'fabui' } as WebStorageDataAccessConfig,
        },
        {
          provide: WEB_STORAGE_SCOPE,
          useValue: sessionContext,
          multi: true,
        },
        {
          provide: WEB_STORAGE_SCOPE,
          useValue: localContext,
          multi: true,
        },
        {
          provide: WEB_STORAGE_SCOPE,
          useValue: hybridContext,
          multi: true,
        },
      ],
    });

    const addEventListenerSpy = jest.spyOn(window, 'addEventListener');
    service = TestBed.inject(WebStorageService);
    const found = addEventListenerSpy.mock.calls.find((args) => args[0] === 'storage');
    storageHandler = found ? (found[1] as unknown as (event: StorageEvent) => void) : undefined;
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should read and write session storage when behavior is session', () => {
    service.set(sessionContext, { search: 'alpha' });

    expect(sessionStorageMock.setItem).toHaveBeenCalledWith(
      'fabui--c:session-key--b:SESSION',
      JSON.stringify({ search: 'alpha' })
    );
    expect(localStorageMock.setItem).not.toHaveBeenCalled();

    const result = service.get(sessionContext);
    expect(result).toEqual({ search: 'alpha' });
  });

  it('should read and write local storage when behavior is local', () => {
    service.set(localContext, { page: 2 });

    expect(localStorageMock.setItem).toHaveBeenCalledWith('fabui--c:local-key--b:LOCAL', JSON.stringify({ page: 2 }));
    expect(sessionStorageMock.setItem).not.toHaveBeenCalled();

    const result = service.get(localContext);
    expect(result).toEqual({ page: 2 });
  });

  it('should write to both storages and read session first when behavior is hybrid', () => {
    service.set(hybridContext, { name: 'primary' });

    expect(sessionStorageMock.setItem).toHaveBeenCalledWith(
      'fabui--c:hybrid-key--b:HYBRID',
      JSON.stringify({ name: 'primary' })
    );
    expect(localStorageMock.setItem).toHaveBeenCalledWith(
      'fabui--c:hybrid-key--b:HYBRID',
      JSON.stringify({ name: 'primary' })
    );

    localStorageMock.__setStoreValue?.('fabui--c:hybrid-key--b:HYBRID', JSON.stringify({ name: 'fallback' }));

    const result = service.get(hybridContext);
    expect(result).toEqual({ name: 'primary' });
  });

  it('should fall back to local storage when session is missing and behavior is hybrid', () => {
    localStorageMock.__setStoreValue?.('fabui--c:hybrid-key--b:HYBRID', JSON.stringify({ name: 'fallback' }));

    const result = service.get(hybridContext);
    expect(result).toEqual({ name: 'fallback' });
  });

  it('should return undefined when stored JSON is corrupted', () => {
    sessionStorageMock.__setStoreValue?.('fabui--c:session-key--b:SESSION', 'not-json');

    const result = service.get(sessionContext);
    expect(result).toBeUndefined();
  });

  it('should remove entries when remove is called', () => {
    service.set(hybridContext, { name: 'remove-me' });

    service.remove(hybridContext);

    expect(sessionStorageMock.removeItem).toHaveBeenCalledWith('fabui--c:hybrid-key--b:HYBRID');
    expect(localStorageMock.removeItem).toHaveBeenCalledWith('fabui--c:hybrid-key--b:HYBRID');
  });

  it('should clear all registered contexts when no context is provided', () => {
    service.set(sessionContext, { search: 'alpha' });
    service.set(localContext, { page: 2 });

    service.clear();

    expect(sessionStorageMock.removeItem).toHaveBeenCalledWith('fabui--c:session-key--b:SESSION');
    expect(localStorageMock.removeItem).toHaveBeenCalledWith('fabui--c:local-key--b:LOCAL');
  });

  it('should remove only the given context when clear is called with a context', () => {
    service.set(sessionContext, { search: 'alpha' });
    service.set(localContext, { page: 2 });

    service.clear(sessionContext);

    expect(sessionStorageMock.removeItem).toHaveBeenCalledWith('fabui--c:session-key--b:SESSION');
    expect(localStorageMock.removeItem).not.toHaveBeenCalled();
  });

  it('should not throw when storage setItem throws', () => {
    sessionStorageMock.setItem = jest.fn(() => {
      throw new Error('quota exceeded');
    });

    expect(() => service.set(sessionContext, { search: 'throws' })).not.toThrow();
  });

  it('should not throw when storage removeItem throws', () => {
    sessionStorageMock.removeItem = jest.fn(() => {
      throw new Error('security error');
    });

    expect(() => service.remove(sessionContext)).not.toThrow();
  });

  it('should reflect updates in watch signal when context changes', () => {
    const sig = service.watch(sessionContext);
    expect(sig()).toBeUndefined();

    service.set(sessionContext, { search: 'beta' });
    expect(sig()).toEqual({ search: 'beta' });

    service.remove(sessionContext);
    expect(sig()).toBeUndefined();
  });

  it('should return the same signal instance when watch is called twice with the same context', () => {
    const sig1 = service.watch(localContext);
    const sig2 = service.watch(localContext);

    expect(sig1).toBe(sig2);
  });

  it('should update watch signal when a cross-tab StorageEvent fires with a valid new value', () => {
    const sig = service.watch(localContext);

    fireStorageEvent({ key: 'fabui--c:local-key--b:LOCAL', newValue: JSON.stringify({ page: 7 }) });

    expect(sig()).toEqual({ page: 7 });
  });

  it('should set watch signal to undefined when a cross-tab StorageEvent fires with a null new value', () => {
    service.set(localContext, { page: 1 });
    const sig = service.watch(localContext);

    fireStorageEvent({ key: 'fabui--c:local-key--b:LOCAL', newValue: null });

    expect(sig()).toBeUndefined();
  });

  it('should set watch signal to undefined when a cross-tab StorageEvent fires with corrupted JSON', () => {
    service.set(localContext, { page: 1 });
    const sig = service.watch(localContext);

    fireStorageEvent({ key: 'fabui--c:local-key--b:LOCAL', newValue: 'not-json' });

    expect(sig()).toBeUndefined();
  });

  it('should ignore StorageEvent when storageArea is neither localStorage nor sessionStorage', () => {
    const sig = service.watch(localContext);
    const otherStorage = createStorageMock();

    fireStorageEvent({
      key: 'fabui--c:local-key--b:LOCAL',
      newValue: JSON.stringify({ page: 7 }),
      storageArea: otherStorage,
    });

    expect(sig()).toBeUndefined();
  });

  it('should update watch signal when a cross-context StorageEvent fires from sessionStorage', () => {
    const sig = service.watch(sessionContext);

    storageHandler!({
      storageArea: sessionStorageMock,
      key: 'fabui--c:session-key--b:SESSION',
      newValue: JSON.stringify({ search: 'external' }),
    } as unknown as StorageEvent);

    expect(sig()).toEqual({ search: 'external' });
  });

  it('should set watch signal to undefined when a cross-context sessionStorage StorageEvent fires with a null new value', () => {
    service.set(sessionContext, { search: 'alpha' });
    const sig = service.watch(sessionContext);

    storageHandler!({
      storageArea: sessionStorageMock,
      key: 'fabui--c:session-key--b:SESSION',
      newValue: null,
    } as unknown as StorageEvent);

    expect(sig()).toBeUndefined();
  });

  it('should set watch signal to undefined when a cross-context sessionStorage StorageEvent fires with corrupted JSON', () => {
    service.set(sessionContext, { search: 'alpha' });
    const sig = service.watch(sessionContext);

    storageHandler!({
      storageArea: sessionStorageMock,
      key: 'fabui--c:session-key--b:SESSION',
      newValue: 'not-json',
    } as unknown as StorageEvent);

    expect(sig()).toBeUndefined();
  });

  it('should ignore StorageEvent when key is null', () => {
    const sig = service.watch(localContext);

    fireStorageEvent({ key: null, newValue: JSON.stringify({ page: 7 }) });

    expect(sig()).toBeUndefined();
  });

  it('should ignore StorageEvent when key does not start with the configured prefix', () => {
    const sig = service.watch(localContext);

    fireStorageEvent({ key: 'other--c:local-key', newValue: JSON.stringify({ page: 7 }) });

    expect(sig()).toBeUndefined();
  });

  it('should not throw when StorageEvent fires for a key without a registered watch signal', () => {
    expect(() =>
      fireStorageEvent({ key: 'fabui--c:hybrid-key--b:HYBRID', newValue: JSON.stringify({ name: 'cross-tab' }) })
    ).not.toThrow();
  });

  it('should not throw when localStorage is unavailable (sessionStorage listener still registers)', () => {
    Object.defineProperty(window, 'localStorage', {
      get: () => {
        throw new Error('localStorage unavailable');
      },
      configurable: true,
    });

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        WebStorageService,
        { provide: WebStorageDataAccessConfig, useValue: { keyPrefix: 'fabui' } as WebStorageDataAccessConfig },
      ],
    });

    expect(() => TestBed.inject(WebStorageService)).not.toThrow();
  });

  it('should not throw when both localStorage and sessionStorage are unavailable', () => {
    Object.defineProperty(window, 'localStorage', {
      get: () => {
        throw new Error('localStorage unavailable');
      },
      configurable: true,
    });
    Object.defineProperty(window, 'sessionStorage', {
      get: () => {
        throw new Error('sessionStorage unavailable');
      },
      configurable: true,
    });

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        WebStorageService,
        { provide: WebStorageDataAccessConfig, useValue: { keyPrefix: 'fabui' } as WebStorageDataAccessConfig },
      ],
    });

    expect(() => TestBed.inject(WebStorageService)).not.toThrow();
  });

  it('should remove the storage event listener when the service is destroyed', () => {
    const removeListenerSpy = jest.spyOn(window, 'removeEventListener');

    TestBed.resetTestingModule();

    expect(removeListenerSpy).toHaveBeenCalledWith('storage', expect.any(Function));
  });

  it('should return undefined from get when localStorage is unavailable', () => {
    Object.defineProperty(window, 'localStorage', {
      get: () => {
        throw new Error('localStorage unavailable');
      },
      configurable: true,
    });

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        WebStorageService,
        { provide: WebStorageDataAccessConfig, useValue: { keyPrefix: 'fabui' } as WebStorageDataAccessConfig },
      ],
    });

    const svc = TestBed.inject(WebStorageService);

    expect(svc.get(localContext)).toBeUndefined();
  });

  it('should not throw when set is called and localStorage is unavailable', () => {
    Object.defineProperty(window, 'localStorage', {
      get: () => {
        throw new Error('localStorage unavailable');
      },
      configurable: true,
    });

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        WebStorageService,
        { provide: WebStorageDataAccessConfig, useValue: { keyPrefix: 'fabui' } as WebStorageDataAccessConfig },
      ],
    });

    const svc = TestBed.inject(WebStorageService);

    expect(() => svc.set(localContext, { page: 1 })).not.toThrow();
  });

  it('should not throw when remove is called and localStorage is unavailable', () => {
    Object.defineProperty(window, 'localStorage', {
      get: () => {
        throw new Error('localStorage unavailable');
      },
      configurable: true,
    });

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        WebStorageService,
        { provide: WebStorageDataAccessConfig, useValue: { keyPrefix: 'fabui' } as WebStorageDataAccessConfig },
      ],
    });

    const svc = TestBed.inject(WebStorageService);

    expect(() => svc.remove(localContext)).not.toThrow();
  });

  it('should update watch signal from sessionStorage StorageEvent when localStorage is null', () => {
    Object.defineProperty(window, 'localStorage', {
      get: () => {
        throw new Error('localStorage unavailable');
      },
      configurable: true,
    });

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        WebStorageService,
        { provide: WebStorageDataAccessConfig, useValue: { keyPrefix: 'fabui' } as WebStorageDataAccessConfig },
      ],
    });

    const addEventListenerSpy = window.addEventListener as jest.MockedFunction<typeof window.addEventListener>;
    const callCountBefore = addEventListenerSpy.mock.calls.length;
    const svc = TestBed.inject(WebStorageService);
    const sig = svc.watch(sessionContext);

    const newCalls = addEventListenerSpy.mock.calls.slice(callCountBefore) as unknown[][];
    const storageCall = newCalls.find((args) => args[0] === 'storage');
    const handler = storageCall ? (storageCall[1] as unknown as (event: StorageEvent) => void) : undefined;

    handler!({
      storageArea: sessionStorageMock,
      key: 'fabui--c:session-key--b:SESSION',
      newValue: JSON.stringify({ search: 'cross-tab' }),
    } as unknown as StorageEvent);

    expect(sig()).toEqual({ search: 'cross-tab' });
  });

  it('should keep Session and Local contexts with the same key fully independent', () => {
    const sharedKeySession: WebStorageContext<{ v: number }> = { key: 'shared', behavior: WebStorageBehavior.Session };
    const sharedKeyLocal: WebStorageContext<{ v: number }> = { key: 'shared', behavior: WebStorageBehavior.Local };

    const sigSession = service.watch(sharedKeySession);
    const sigLocal = service.watch(sharedKeyLocal);

    service.set(sharedKeySession, { v: 1 });

    // Session signal updates; local signal must remain untouched
    expect(sigSession()).toEqual({ v: 1 });
    expect(sigLocal()).toBeUndefined();

    // Physical storage keys are distinct
    expect(sessionStorageMock.setItem).toHaveBeenCalledWith('fabui--c:shared--b:SESSION', JSON.stringify({ v: 1 }));
    expect(localStorageMock.setItem).not.toHaveBeenCalled();

    service.set(sharedKeyLocal, { v: 2 });

    expect(sigLocal()).toEqual({ v: 2 });
    expect(sigSession()).toEqual({ v: 1 }); // unchanged
    expect(localStorageMock.setItem).toHaveBeenCalledWith('fabui--c:shared--b:LOCAL', JSON.stringify({ v: 2 }));
  });

  it('should not update the watch signal when the value exceeds MAX_VALUE_CHARS', () => {
    const sig = service.watch(sessionContext);
    service.set(sessionContext, { search: 'initial' });
    expect(sig()).toEqual({ search: 'initial' });

    const oversizedValue = { search: 'x'.repeat(51_000) };
    service.set(sessionContext, oversizedValue);

    // Signal must not diverge from storage � oversized writes are silently dropped
    expect(sig()).toEqual({ search: 'initial' });
    expect(sessionStorageMock.setItem).toHaveBeenCalledTimes(1);
  });

  describe('compound prefix (tenancy)', () => {
    function setupWithConfig(
      configOverrides: Partial<{ keyPrefix: string | null; tenantId: string | null; userId: string | null }>
    ): {
      svc: WebStorageService;
      identityService: WebStorageIdentityService;
      handler: (event: StorageEvent) => void;
    } {
      // Reuse the outer beforeEach spy � record how many calls exist before the reset.
      const listenerMock = window.addEventListener as jest.MockedFunction<typeof window.addEventListener>;
      const callCountBefore = listenerMock.mock.calls.length;

      const keyPrefixValue = configOverrides.keyPrefix !== undefined ? configOverrides.keyPrefix : 'fabui';
      const identityService = new WebStorageIdentityService();
      identityService.update(configOverrides.tenantId ?? null, configOverrides.userId ?? null);

      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          WebStorageService,
          {
            provide: WebStorageDataAccessConfig,
            useValue: { keyPrefix: keyPrefixValue },
          },
          {
            provide: WebStorageIdentityService,
            useValue: identityService,
          },
        ],
      });
      const svc = TestBed.inject(WebStorageService);

      // Pick up the storage handler registered by the new service.
      const newCalls = listenerMock.mock.calls.slice(callCountBefore) as unknown[][];
      const storageCall = newCalls.find((args) => args[0] === 'storage');
      const handler = storageCall
        ? (storageCall[1] as unknown as (event: StorageEvent) => void)
        : () => {
            return;
          };

      return { svc, identityService, handler };
    }

    const tenantUserContext: WebStorageContext<{ page: number }> = {
      key: 'tenant-user-key',
      behavior: WebStorageBehavior.Local,
      includeTenant: true,
      includeUser: true,
    };

    it('should use keyPrefix alone when tenantId and userId are null', () => {
      const { svc } = setupWithConfig({ tenantId: null, userId: null });
      svc.set(localContext, { page: 1 });
      expect(localStorageMock.setItem).toHaveBeenCalledWith('fabui--c:local-key--b:LOCAL', JSON.stringify({ page: 1 }));
    });

    it('should skip write when keyPrefix is null (empty prefix treated as invalid key)', () => {
      const { svc } = setupWithConfig({ keyPrefix: null as unknown as string, tenantId: null, userId: null });
      svc.set(localContext, { page: 1 });
      expect(localStorageMock.setItem).not.toHaveBeenCalled();
    });

    it('should scope key with tenantId when only tenantId is set', () => {
      const tenantOnlyContext: WebStorageContext<{ page: number }> = {
        key: 'tenant-user-key',
        behavior: WebStorageBehavior.Local,
        includeTenant: true,
      };
      const { svc } = setupWithConfig({ tenantId: 'tenant-abc' });
      svc.set(tenantOnlyContext, { page: 1 });
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'fabui--t:tenant-abc--c:tenant-user-key--b:LOCAL',
        JSON.stringify({ page: 1 })
      );
    });

    it('should scope key with userId when only userId is set', () => {
      const userOnlyContext: WebStorageContext<{ page: number }> = {
        key: 'tenant-user-key',
        behavior: WebStorageBehavior.Local,
        includeUser: true,
      };
      const { svc } = setupWithConfig({ userId: 'user-xyz' });
      svc.set(userOnlyContext, { page: 1 });
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'fabui--u:user-xyz--c:tenant-user-key--b:LOCAL',
        JSON.stringify({ page: 1 })
      );
    });

    it('should scope key with both tenantId and userId when both are set', () => {
      const { svc } = setupWithConfig({ tenantId: 'tenant-abc', userId: 'user-xyz' });
      svc.set(tenantUserContext, { page: 1 });
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'fabui--t:tenant-abc--u:user-xyz--c:tenant-user-key--b:LOCAL',
        JSON.stringify({ page: 1 })
      );
    });

    it('should isolate data between different tenants', () => {
      const { svc: svcA } = setupWithConfig({ tenantId: 'tenant-a' });
      svcA.set(tenantUserContext, { page: 1 });

      const { svc: svcB } = setupWithConfig({ tenantId: 'tenant-b' });
      expect(svcB.get(tenantUserContext)).toBeUndefined();
    });

    it('should isolate data between users within the same tenant', () => {
      const { svc: svcA } = setupWithConfig({ tenantId: 'tenant-a', userId: 'user-1' });
      svcA.set(tenantUserContext, { page: 1 });

      const { svc: svcB } = setupWithConfig({ tenantId: 'tenant-a', userId: 'user-2' });
      expect(svcB.get(tenantUserContext)).toBeUndefined();
    });

    it('should pick up dynamically updated tenantId and userId without recreating the service', () => {
      const { svc, identityService } = setupWithConfig({});

      svc.set(tenantUserContext, { page: 1 });
      expect(localStorageMock.setItem).not.toHaveBeenCalled();

      jest.clearAllMocks();
      identityService.update('tenant-abc', 'user-xyz');

      svc.set(tenantUserContext, { page: 2 });
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'fabui--t:tenant-abc--u:user-xyz--c:tenant-user-key--b:LOCAL',
        JSON.stringify({ page: 2 })
      );
    });

    it('should update watch signal on StorageEvent using compound prefix', () => {
      const { svc, handler } = setupWithConfig({ tenantId: 'tenant-abc', userId: 'user-xyz' });
      const sig = svc.watch(tenantUserContext);

      handler({
        storageArea: localStorageMock,
        key: 'fabui--t:tenant-abc--u:user-xyz--c:tenant-user-key--b:LOCAL',
        newValue: JSON.stringify({ page: 9 }),
      } as unknown as StorageEvent);

      expect(sig()).toEqual({ page: 9 });
    });

    it('should ignore StorageEvent with a different tenant prefix', () => {
      const { svc, handler } = setupWithConfig({ tenantId: 'tenant-abc' });
      const sig = svc.watch(tenantUserContext);

      handler({
        storageArea: localStorageMock,
        key: 'fabui--t:tenant-OTHER--u:user-xyz--c:tenant-user-key',
        newValue: JSON.stringify({ page: 9 }),
      } as unknown as StorageEvent);

      expect(sig()).toBeUndefined();
    });

    describe('context-level isolation flags', () => {
      const crossTenantContext: WebStorageContext<{ page: number }> = {
        key: 'cross-tenant-key',
        behavior: WebStorageBehavior.Local,
        includeTenant: false,
        includeUser: false,
      };

      const tenantOnlyContext: WebStorageContext<{ page: number }> = {
        key: 'tenant-only-key',
        behavior: WebStorageBehavior.Local,
        includeTenant: true,
        includeUser: false,
      };

      const userOnlyContext: WebStorageContext<{ page: number }> = {
        key: 'user-only-key',
        behavior: WebStorageBehavior.Local,
        includeTenant: false,
        includeUser: true,
      };

      it('should omit both tenant and user from key when includeTenant and includeUser are false', () => {
        const { svc } = setupWithConfig({ tenantId: 'tenant-abc', userId: 'user-xyz' });
        svc.set(crossTenantContext, { page: 1 });
        expect(localStorageMock.setItem).toHaveBeenCalledWith(
          'fabui--c:cross-tenant-key--b:LOCAL',
          JSON.stringify({ page: 1 })
        );
      });

      it('should include tenant but omit user when includeUser is false', () => {
        const { svc } = setupWithConfig({ tenantId: 'tenant-abc', userId: 'user-xyz' });
        svc.set(tenantOnlyContext, { page: 1 });
        expect(localStorageMock.setItem).toHaveBeenCalledWith(
          'fabui--t:tenant-abc--c:tenant-only-key--b:LOCAL',
          JSON.stringify({ page: 1 })
        );
      });

      it('should include user but omit tenant when includeTenant is false', () => {
        const { svc } = setupWithConfig({ tenantId: 'tenant-abc', userId: 'user-xyz' });
        svc.set(userOnlyContext, { page: 1 });
        expect(localStorageMock.setItem).toHaveBeenCalledWith(
          'fabui--u:user-xyz--c:user-only-key--b:LOCAL',
          JSON.stringify({ page: 1 })
        );
      });

      it('should share data across different tenants when includeTenant is false', () => {
        const { svc: svcA } = setupWithConfig({ tenantId: 'tenant-a' });
        svcA.set(crossTenantContext, { page: 42 });

        const { svc: svcB } = setupWithConfig({ tenantId: 'tenant-b' });
        expect(svcB.get(crossTenantContext)).toEqual({ page: 42 });
      });

      it('should share data across different users when includeUser is false', () => {
        const { svc: svcA } = setupWithConfig({ tenantId: 'tenant-a', userId: 'user-1' });
        svcA.set(tenantOnlyContext, { page: 99 });

        const { svc: svcB } = setupWithConfig({ tenantId: 'tenant-a', userId: 'user-2' });
        expect(svcB.get(tenantOnlyContext)).toEqual({ page: 99 });
      });

      it('should omit tenant and user from key by default when flags are undefined', () => {
        const { svc } = setupWithConfig({ tenantId: 'tenant-abc', userId: 'user-xyz' });
        svc.set(localContext, { page: 1 });
        expect(localStorageMock.setItem).toHaveBeenCalledWith(
          'fabui--c:local-key--b:LOCAL',
          JSON.stringify({ page: 1 })
        );
      });

      it('should update watch signal on cross-tab StorageEvent when includeTenant and includeUser are false', () => {
        const { svc, handler } = setupWithConfig({ tenantId: 'tenant-abc', userId: 'user-xyz' });
        const sig = svc.watch(crossTenantContext);

        handler({
          storageArea: localStorageMock,
          key: 'fabui--c:cross-tenant-key--b:LOCAL',
          newValue: JSON.stringify({ page: 5 }),
        } as unknown as StorageEvent);

        expect(sig()).toEqual({ page: 5 });
      });

      it('should update watch signal on cross-tab StorageEvent when only includeTenant is false', () => {
        const { svc, handler } = setupWithConfig({ tenantId: 'tenant-abc', userId: 'user-xyz' });
        const sig = svc.watch(tenantOnlyContext);

        handler({
          storageArea: localStorageMock,
          key: 'fabui--t:tenant-abc--c:tenant-only-key--b:LOCAL',
          newValue: JSON.stringify({ page: 7 }),
        } as unknown as StorageEvent);

        expect(sig()).toEqual({ page: 7 });
      });

      it('should not update watch signal when cross-tab event key uses app-level prefix but context expects shorter prefix', () => {
        const { svc, handler } = setupWithConfig({ tenantId: 'tenant-abc', userId: 'user-xyz' });
        const sig = svc.watch(crossTenantContext);

        handler({
          storageArea: localStorageMock,
          key: 'fabui--t:tenant-abc--u:user-xyz--c:cross-tenant-key',
          newValue: JSON.stringify({ page: 99 }),
        } as unknown as StorageEvent);

        expect(sig()).toBeUndefined();
      });
    });
  });
});
