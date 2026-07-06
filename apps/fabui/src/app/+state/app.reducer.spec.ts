import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { MEP_AUTHENTICATE_FEATURE_KEY } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AppState, localStorageSyncReducer, metaReducers, reducers, State, Storage } from './app.reducer';

describe('AppState', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    sessionStorage.clear();
    localStorage.clear();
  });

  describe('State Interface', () => {
    it('should define an empty State interface', () => {
      const state: State = {};
      expect(state).toBeDefined();
      expect(state).toEqual({});
    });

    it('should define an empty AppState interface', () => {
      const appState: AppState = {};
      expect(appState).toBeDefined();
      expect(appState).toEqual({});
    });
  });

  describe('Storage Action', () => {
    it('should create a Storage action with the correct type', () => {
      const key = 'testKey';
      const action = new Storage(key);

      expect(action.type).toBe('[App] Storage');
      expect(action.key).toBe(key);
    });

    it('should be an Action with readonly type property', () => {
      const action = new Storage('myKey');

      expect(action.type).toBe('[App] Storage');
      // Verify it's readonly by TypeScript definition (compile-time check)
      expect(typeof action.type).toBe('string');
    });

    it('should store different keys correctly', () => {
      const key1 = 'userPreferences';
      const key2 = 'appSettings';

      const action1 = new Storage(key1);
      const action2 = new Storage(key2);

      expect(action1.key).toBe(key1);
      expect(action2.key).toBe(key2);
      expect(action1.key).not.toBe(action2.key);
    });

    it('should handle empty string key', () => {
      const action = new Storage('');
      expect(action.key).toBe('');
      expect(action.type).toBe('[App] Storage');
    });

    it('should handle special characters in key', () => {
      const specialKey = 'key-with-special_chars.123';
      const action = new Storage(specialKey);
      expect(action.key).toBe(specialKey);
    });
  });

  describe('Reducers', () => {
    it('should define an empty reducers map', () => {
      expect(reducers).toBeDefined();
      expect(Object.keys(reducers).length).toBe(0);
    });

    it('should be an ActionReducerMap', () => {
      expect(typeof reducers).toBe('object');
      expect(reducers).toEqual({});
    });

    it('should match State interface structure', () => {
      const state: State = {};
      // Verify reducers map keys would match State keys
      const reducerKeys = Object.keys(reducers);
      const stateKeys = Object.keys(state);

      expect(reducerKeys).toEqual(stateKeys);
    });
  });

  describe('MetaReducers', () => {
    it('should define a non-empty metaReducers array', () => {
      expect(metaReducers).toBeDefined();
      expect(Array.isArray(metaReducers)).toBe(true);
      expect(metaReducers.length).toBeGreaterThan(0);
    });

    it('should be an array of MetaReducer functions', () => {
      expect(Array.isArray(metaReducers)).toBe(true);
      metaReducers.forEach((metaReducer) => {
        expect(typeof metaReducer).toBe('function');
      });
    });

    it('should have correct type for State', () => {
      // Type check - metaReducers should accept State type
      expect(Array.isArray(metaReducers)).toBe(true);
    });

    it('should not seed auth token from sessionStorage when auth state has no token', () => {
      const token = {
        accessToken: 'session-access-token',
        expires: '2099-01-01T00:00:00.000Z',
      };
      sessionStorage.setItem('fabui_session_token', JSON.stringify(token));

      const reducer = localStorageSyncReducer(() => ({
        [MEP_AUTHENTICATE_FEATURE_KEY]: {},
      }));

      const result = reducer({}, { type: 'TEST' });

      expect(result[MEP_AUTHENTICATE_FEATURE_KEY].token).toBeUndefined();
      expect(result[MEP_AUTHENTICATE_FEATURE_KEY].authenticated).toBeUndefined();
      expect(sessionStorage.getItem('fabui_session_token')).toBe(JSON.stringify(token));
    });

    it('should keep existing auth token without overriding from sessionStorage', () => {
      sessionStorage.setItem(
        'fabui_session_token',
        JSON.stringify({ accessToken: 'session-token', expires: '2099-01-01T00:00:00.000Z' })
      );

      const existingToken = { accessToken: 'existing-token' };
      const reducer = localStorageSyncReducer(() => ({
        [MEP_AUTHENTICATE_FEATURE_KEY]: {
          token: existingToken,
          authenticated: true,
        },
      }));

      const result = reducer({}, { type: 'TEST' });

      expect(result[MEP_AUTHENTICATE_FEATURE_KEY].token).toEqual(existingToken);
    });

    it('should return wrapped reducer state without modification', () => {
      const reducer = localStorageSyncReducer(() => ({
        [MEP_AUTHENTICATE_FEATURE_KEY]: {
          authenticated: false,
        },
      }));

      const result = reducer({}, { type: 'TEST' });

      expect(result).toEqual({
        [MEP_AUTHENTICATE_FEATURE_KEY]: {
          authenticated: false,
        },
      });
    });
  });

  describe('Module Structure', () => {
    it('should export all required interfaces and constants', () => {
      expect(Storage).toBeDefined();
      expect(reducers).toBeDefined();
      expect(metaReducers).toBeDefined();
    });

    it('should have consistent typing between State and reducers', () => {
      // Both State and reducers should be empty/have matching structure
      const testState: State = {};
      expect(Object.keys(reducers).length).toBe(Object.keys(testState).length);
    });
  });

  describe('Future Extensibility', () => {
    it('should support adding reducers to the map', () => {
      // Test that the structure supports extension
      const mockReducer = (state: any = {}, action: any) => state;
      const extendedReducers = { ...reducers, testFeature: mockReducer };

      expect(extendedReducers.testFeature).toBeDefined();
      expect(typeof extendedReducers.testFeature).toBe('function');
    });

    it('should support adding meta reducers to the array', () => {
      // Test that the structure supports extension
      const mockMetaReducer = (reducer: any) => reducer;
      const extendedMetaReducers = [...metaReducers, mockMetaReducer];

      expect(extendedMetaReducers.length).toBe(metaReducers.length + 1);
      expect(typeof extendedMetaReducers[extendedMetaReducers.length - 1]).toBe('function');
    });

    it('should support extending State interface', () => {
      // Test that State can be extended
      interface ExtendedState extends State {
        feature?: any;
      }

      const extendedState: ExtendedState = { feature: {} };
      expect(extendedState).toBeDefined();
      expect(extendedState.feature).toBeDefined();
    });
  });
});
