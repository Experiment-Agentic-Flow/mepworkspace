import { TestBed } from '@angular/core/testing';
import { TokenStorageService } from './token-storage.service';
import { accessTokenConstant } from './common.models';

describe('TokenStorageService', () => {
  let service: TokenStorageService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TokenStorageService);

    // Ensure localStorage is clean before each test
    const store: { [key: string]: string } = {};
    const mockLocalStorage = {
      getItem: (key: string) => store[key] || null,
      setItem: (key: string, value: string) => {
        store[key] = value.toString();
      },
      removeItem: (key: string) => {
        delete store[key];
      },
      clear: () => {
        Object.keys(store).forEach((key) => delete store[key]);
      },
    };

    Object.defineProperty(window, 'localStorage', {
      value: mockLocalStorage,
      writable: true,
    });
  });

  afterEach(() => {
    localStorage.clear();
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

    it('should prefer in-memory over localStorage', () => {
      const inMemoryToken = 'in-memory-token';
      const legacyStorageToken = 'legacy-storage-token';

      // Set both in-memory and legacy localStorage
      service.setToken(inMemoryToken);
      localStorage.setItem(accessTokenConstant, legacyStorageToken);

      // Should return in-memory token, not localStorage
      expect(service.getToken()).toBe(inMemoryToken);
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

      // Second call: should return from in-memory (not localStorage)
      // This test verifies migration is sticky
      const secondCall = service.getToken();
      expect(secondCall).toBe(legacyToken);
    });

    it('should return null when neither in-memory nor localStorage has token', () => {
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

    it('should clear both in-memory and localStorage when both contain tokens', () => {
      const inMemoryToken = 'in-memory-token';
      const legacyToken = 'legacy-token';

      service.setToken(inMemoryToken);
      localStorage.setItem(accessTokenConstant, legacyToken);

      service.clearToken();

      // Both should be empty
      expect(service.getToken()).toBeNull();
      expect(localStorage.getItem(accessTokenConstant)).toBeNull();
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
      // Simulate a real JWT token (very long)
      const longToken =
        'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c' +
        'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';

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
    it('should store token in-memory, NOT in localStorage or sessionStorage', () => {
      service.setToken('secret-token');

      // Token should be retrievable via the service
      expect(service.getToken()).toBe('secret-token');

      // But token should NOT be in any Browser Storage API (this is the real security concern)
      expect(localStorage.getItem(accessTokenConstant)).toBeNull();
      expect(sessionStorage.getItem(accessTokenConstant)).toBeNull();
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
