import { TestBed } from '@angular/core/testing';
import { WebStorageBehavior, WebStorageContext, WEB_STORAGE_SCOPE } from '@hcworkspace/fabui/shared/web-storage/model';
import { WebStorageDataAccessConfig } from '../config/web-storage.config';
import { WebStorageService } from './web-storage.services';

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
          useValue: { keyPrefix: 'fabui.' } as WebStorageDataAccessConfig,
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

    service = TestBed.inject(WebStorageService);
  });

  it('should read and write session storage when behavior is session', () => {
    service.set(sessionContext, { search: 'alpha' });

    expect(sessionStorageMock.setItem).toHaveBeenCalledWith(
      'fabui.session-key',
      JSON.stringify({ search: 'alpha' })
    );
    expect(localStorageMock.setItem).not.toHaveBeenCalled();

    const result = service.get(sessionContext);
    expect(result).toEqual({ search: 'alpha' });
  });

  it('should read and write local storage when behavior is local', () => {
    service.set(localContext, { page: 2 });

    expect(localStorageMock.setItem).toHaveBeenCalledWith(
      'fabui.local-key',
      JSON.stringify({ page: 2 })
    );
    expect(sessionStorageMock.setItem).not.toHaveBeenCalled();

    const result = service.get(localContext);
    expect(result).toEqual({ page: 2 });
  });

  it('should write to both storages and read session first when behavior is hybrid', () => {
    service.set(hybridContext, { name: 'primary' });

    expect(sessionStorageMock.setItem).toHaveBeenCalledWith(
      'fabui.hybrid-key',
      JSON.stringify({ name: 'primary' })
    );
    expect(localStorageMock.setItem).toHaveBeenCalledWith(
      'fabui.hybrid-key',
      JSON.stringify({ name: 'primary' })
    );

    localStorageMock.__setStoreValue?.('fabui.hybrid-key', JSON.stringify({ name: 'fallback' }));

    const result = service.get(hybridContext);
    expect(result).toEqual({ name: 'primary' });
  });

  it('should fall back to local storage when session is missing and behavior is hybrid', () => {
    localStorageMock.__setStoreValue?.('fabui.hybrid-key', JSON.stringify({ name: 'fallback' }));

    const result = service.get(hybridContext);
    expect(result).toEqual({ name: 'fallback' });
  });

  it('should return undefined when stored JSON is corrupted', () => {
    sessionStorageMock.__setStoreValue?.('fabui.session-key', 'not-json');

    const result = service.get(sessionContext);
    expect(result).toBeUndefined();
  });

  it('should remove entries when remove is called', () => {
    service.set(hybridContext, { name: 'remove-me' });

    service.remove(hybridContext);

    expect(sessionStorageMock.removeItem).toHaveBeenCalledWith('fabui.hybrid-key');
    expect(localStorageMock.removeItem).toHaveBeenCalledWith('fabui.hybrid-key');
  });

  it('should clear all registered contexts when no context is provided', () => {
    service.set(sessionContext, { search: 'alpha' });
    service.set(localContext, { page: 2 });

    service.clear();

    expect(sessionStorageMock.removeItem).toHaveBeenCalledWith('fabui.session-key');
    expect(localStorageMock.removeItem).toHaveBeenCalledWith('fabui.local-key');
  });

  it('should remove only the given context when clear is called with a context', () => {
    service.set(sessionContext, { search: 'alpha' });
    service.set(localContext, { page: 2 });

    service.clear(sessionContext);

    expect(sessionStorageMock.removeItem).toHaveBeenCalledWith('fabui.session-key');
    expect(localStorageMock.removeItem).not.toHaveBeenCalled();
  });

  it('should not throw when storage setItem throws', () => {
    sessionStorageMock.setItem = jest.fn(() => { throw new Error('quota exceeded'); });

    expect(() => service.set(sessionContext, { search: 'throws' })).not.toThrow();
  });

  it('should not throw when storage removeItem throws', () => {
    sessionStorageMock.removeItem = jest.fn(() => { throw new Error('security error'); });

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
});
