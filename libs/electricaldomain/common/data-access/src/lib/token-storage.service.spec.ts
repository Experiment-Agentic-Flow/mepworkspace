import { TestBed } from '@angular/core/testing';
import { TokenStorageService } from './token-storage.service';
import { accessTokenConstant } from './common.models';

describe('TokenStorageService', () => {
  let service: TokenStorageService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TokenStorageService);

    // Ensure browser storage is clean before each test
    const localStore: { [key: string]: string } = {};
    const sessionStore: { [key: string]: string } = {};
    const mockLocalStorage = {
      getItem: (key: string) => localStore[key] || null,
      setItem: (key: string, value: string) => {
        localStore[key] = value.toString();
      },
      removeItem: (key: string) => {
        delete localStore[key];
      },
      clear: () => {
        Object.keys(localStore).forEach((key) => delete localStore[key]);
      },
    };

    const mockSessionStorage = {
      getItem: (key: string) => sessionStore[key] || null,
      setItem: (key: string, value: string) => {
        sessionStore[key] = value.toString();
      },
      removeItem: (key: string) => {
        delete sessionStore[key];
      },
      clear: () => {
        Object.keys(sessionStore).forEach((key) => delete sessionStore[key]);
      },
    };

    Object.defineProperty(window, 'localStorage', {
      value: mockLocalStorage,
      writable: true,
    });

    Object.defineProperty(window, 'sessionStorage', {
      value: mockSessionStorage,
      writable: true,
    });

    // TokenStorageService is provided in root; clear any leaked in-memory state across tests
    service.clearToken();
  });

  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    service.clearToken();
  });

  describe('setToken', () => {
    it('should store token in memory', () => {
      const testToken = 'test-jwt-token-123';

      service.setToken(testToken);
      const retrieved = service.getToken();

      expect(retrieved).toBe(testToken);
    });

    it('should remove legacy localStorage token when setting new token', () => {
      const legacyToken = 'old-token-from-localStorage';
      localStorage.setItem(accessTokenConstant, legacyToken);

      const newToken = 'new-jwt-token-456';
      service.setToken(newToken);

      // localStorage should be empty
      expect(localStorage.getItem(accessTokenConstant)).toBeNull();
      // sessionStorage should contain the current token
      expect(sessionStorage.getItem(accessTokenConstant)).toBe(newToken);
      // In-memory should have new token
      expect(service.getToken()).toBe(newToken);
    });

    it('should treat empty string token as falsy and return null on empty string input', () => {
      // Empty strings are falsy in JavaScript, so getToken() will skip the in-memory
      // check and return null. This is acceptable behavior since empty JWT is invalid.
      service.setToken('');
      expect(service.getToken()).toBeNull();
    });
  });

  describe('getToken - fast path (in-memory)', () => {
    it('should return token from in-memory storage when available', () => {
      const testToken = 'fast-path-token';
      service.setToken(testToken);

      // Call getToken multiple times; should always return from in-memory
      expect(service.getToken()).toBe(testToken);
      expect(service.getToken()).toBe(testToken);
    });

    it('should prefer in-memory over localStorage and sessionStorage', () => {
      const inMemoryToken = 'in-memory-token';
      const legacyStorageToken = 'legacy-storage-token';
      const sessionToken = 'session-storage-token';

      // Set both in-memory and legacy localStorage
      service.setToken(inMemoryToken);
      localStorage.setItem(accessTokenConstant, legacyStorageToken);
      sessionStorage.setItem(accessTokenConstant, sessionToken);

      // Should return in-memory token, not browser storage
      expect(service.getToken()).toBe(inMemoryToken);
    });
  });

  describe('getToken - sessionStorage path', () => {
    it('should restore token from sessionStorage when in-memory is empty', () => {
      const persistedToken = 'session-storage-token-123';
      sessionStorage.setItem(accessTokenConstant, persistedToken);

      expect(service.getToken()).toBe(persistedToken);
      expect(service.getToken()).toBe(persistedToken);
    });
  });

  describe('getToken - migration path (legacy localStorage fallback)', () => {
    it('should migrate token from localStorage when in-memory is empty', () => {
      const legacyToken = 'legacy-storage-token-789';
      localStorage.setItem(accessTokenConstant, legacyToken);

      // Call getToken when in-memory is null
      const retrieved = service.getToken();

      expect(retrieved).toBe(legacyToken);
      // Legacy token should be cleared from localStorage after retrieval
      expect(localStorage.getItem(accessTokenConstant)).toBeNull();
      // Legacy token should be promoted to sessionStorage
      expect(sessionStorage.getItem(accessTokenConstant)).toBe(legacyToken);
      // Subsequent calls should return from in-memory
      expect(service.getToken()).toBe(legacyToken);
    });

    it('should promote legacy localStorage token to in-memory on first retrieval', () => {
      const legacyToken = 'legacy-token-for-promotion';
      localStorage.setItem(accessTokenConstant, legacyToken);

      // First call: retrieves from localStorage
      const firstCall = service.getToken();
      expect(firstCall).toBe(legacyToken);

      // Verify localStorage is now empty (migrated away)
      expect(localStorage.getItem(accessTokenConstant)).toBeNull();
      expect(sessionStorage.getItem(accessTokenConstant)).toBe(legacyToken);

      // Second call: should return from in-memory (not localStorage)
      // This test verifies migration is sticky
      const secondCall = service.getToken();
      expect(secondCall).toBe(legacyToken);
    });

    it('should return null when memory, sessionStorage and localStorage have no token', () => {
      expect(service.getToken()).toBeNull();
    });
  });

  describe('clearToken', () => {
    it('should clear in-memory token', () => {
      service.setToken('test-token');
      expect(service.getToken()).toBe('test-token');

      service.clearToken();

      expect(service.getToken()).toBeNull();
    });

    it('should clear legacy localStorage token', () => {
      const legacyToken = 'legacy-token-for-clear';
      localStorage.setItem(accessTokenConstant, legacyToken);

      service.clearToken();

      expect(localStorage.getItem(accessTokenConstant)).toBeNull();
      expect(service.getToken()).toBeNull();
    });

    it('should clear in-memory, sessionStorage and localStorage when all contain tokens', () => {
      const inMemoryToken = 'in-memory-token';
      const legacyToken = 'legacy-token';
      const sessionToken = 'session-token';

      service.setToken(inMemoryToken);
      localStorage.setItem(accessTokenConstant, legacyToken);
      sessionStorage.setItem(accessTokenConstant, sessionToken);

      service.clearToken();

      // All stores should be empty
      expect(service.getToken()).toBeNull();
      expect(localStorage.getItem(accessTokenConstant)).toBeNull();
      expect(sessionStorage.getItem(accessTokenConstant)).toBeNull();
    });

    it('should be idempotent (clearing twice should be safe)', () => {
      service.setToken('test-token');
      service.clearToken();
      service.clearToken(); // Should not throw

      expect(service.getToken()).toBeNull();
    });
  });

  describe('complex scenarios', () => {
    it('should handle sequence: set -> clear -> set -> get', () => {
      const token1 = 'token-1';
      const token2 = 'token-2';

      service.setToken(token1);
      expect(service.getToken()).toBe(token1);

      service.clearToken();
      expect(service.getToken()).toBeNull();

      service.setToken(token2);
      expect(service.getToken()).toBe(token2);
    });

    it('should handle rapid set/get cycles', () => {
      for (let i = 0; i < 5; i++) {
        const token = `token-${i}`;
        service.setToken(token);
        expect(service.getToken()).toBe(token);
      }
    });

    it('should upgrade from localStorage to in-memory then handle clear', () => {
      // Legacy setup
      const legacyToken = 'legacy-token-for-upgrade';
      localStorage.setItem(accessTokenConstant, legacyToken);

      // First access (migration)
      expect(service.getToken()).toBe(legacyToken);
      expect(localStorage.getItem(accessTokenConstant)).toBeNull();

      // Verify it's now in-memory
      expect(service.getToken()).toBe(legacyToken);

      // Clear
      service.clearToken();
      expect(service.getToken()).toBeNull();
    });

    it('should handle long token strings', () => {
      const longToken =
        'test-token-' + 'a'.repeat(300) + '-' + 'b'.repeat(200);

      service.setToken(longToken);
      expect(service.getToken()).toBe(longToken);
      expect(service.getToken().length).toBe(longToken.length);
    });

    it('should handle special characters in token', () => {
      const specialToken = 'token-with-special-chars-!@#$%^&*()_+-=[]{}|;:",.<>?';
      service.setToken(specialToken);
      expect(service.getToken()).toBe(specialToken);
    });
  });

  describe('security concerns', () => {
    it('should store token in-memory and sessionStorage, NOT in localStorage', () => {
      service.setToken('secret-token');

      // Token should be retrievable via the service
      expect(service.getToken()).toBe('secret-token');

      // Token should not be in localStorage
      expect(localStorage.getItem(accessTokenConstant)).toBeNull();
      expect(sessionStorage.getItem(accessTokenConstant)).toBe('secret-token');
    });

    it('should clean up legacy localStorage on every migration', () => {
      const legacyToken = 'should-be-cleaned-up';
      localStorage.setItem(accessTokenConstant, legacyToken);

      service.getToken();
      expect(localStorage.getItem(accessTokenConstant)).toBeNull();

      // Set another legacy token and verify it's cleaned up again
      localStorage.setItem(accessTokenConstant, 'another-legacy-token');
      service.clearToken();
      expect(localStorage.getItem(accessTokenConstant)).toBeNull();
    });

    it('should preserve in-memory token even if localStorage is manually cleared', () => {
      const token = 'token-to-preserve';
      service.setToken(token);
      localStorage.clear(); // Simulate external storage clear

      // Token should still be retrievable from in-memory
      expect(service.getToken()).toBe(token);
    });
  });
});
