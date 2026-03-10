import { rehydrateApplicationState, localStorageSync } from 'ngrx-store-localstorage';

jest.mock('ngrx-store-localstorage', () => ({
  rehydrateApplicationState: jest.fn(),
  localStorageSync: jest.fn(),
}));

const mockRehydrate = rehydrateApplicationState as jest.Mock;
const mockLocalStorageSync = localStorageSync as jest.Mock;

import {
  AppState,
  clearState,
  localStorageSyncReducer,
  metaReducers,
  reducers,
  State,
  Storage,
} from './app.reducer';

const CLEAR_TOKEN = '[MepAuthenticate] ClearToken';

describe('FABUI app reducer', () => {
  describe('State interfaces', () => {
    it('should define State and AppState interfaces', () => {
      const state: State = {};
      const appState: AppState = {};

      expect(state).toEqual({});
      expect(appState).toEqual({});
    });
  });

  describe('Storage action', () => {
    it('should create a storage action compatible with ngrx-store-localstorage', () => {
      const action = new Storage('mepauthenticate');

      expect(action.type).toBe('@ngrx/store/storage');
      expect(action.payload).toBe('mepauthenticate');
    });
  });

  describe('Reducers', () => {
    it('should define an empty root reducers map', () => {
      expect(reducers).toEqual({});
    });
  });

  describe('Meta reducers', () => {
    it('should register localStorage sync and clear-state reducers', () => {
      expect(metaReducers.length).toBe(2);
      expect(metaReducers).toContain(localStorageSyncReducer);
      expect(metaReducers).toContain(clearState);
    });
  });

  describe('clearState', () => {
    it('should clear persisted slices on CLEAR_TOKEN', () => {
      const baseReducer = jest.fn((state, _action) => state);
      const wrappedReducer = clearState(baseReducer);
      const initialState = {
        mepauthenticate: { authenticated: true },
        unrelated: { keep: true },
      };

      const result = wrappedReducer(initialState, { type: CLEAR_TOKEN });

      expect(result.mepauthenticate).toBeUndefined();
      expect(result.unrelated).toEqual({ keep: true });
      expect(baseReducer).toHaveBeenCalledTimes(1);
    });

    it('should pass through non-clear actions unchanged', () => {
      const baseReducer = jest.fn((state, _action) => state);
      const wrappedReducer = clearState(baseReducer);
      const initialState = { mepauthenticate: { authenticated: true } };
      const action = { type: '[Test] Action' };

      const result = wrappedReducer(initialState, action);

      expect(result).toEqual(initialState);
      expect(baseReducer).toHaveBeenCalledWith(initialState, action);
    });

    it('should handle CLEAR_TOKEN when state is null', () => {
      const baseReducer = jest.fn((state, _action) => state ?? {});
      const wrappedReducer = clearState(baseReducer);

      expect(() => wrappedReducer(null, { type: CLEAR_TOKEN })).not.toThrow();
      expect(baseReducer).toHaveBeenCalledTimes(1);
    });

    it('should handle CLEAR_TOKEN when persisted keys are already undefined', () => {
      const baseReducer = jest.fn((state, _action) => state);
      const wrappedReducer = clearState(baseReducer);
      const state = { unrelated: { keep: true } };

      const result = wrappedReducer(state, { type: CLEAR_TOKEN });

      expect(result.unrelated).toEqual({ keep: true });
      expect(baseReducer).toHaveBeenCalledTimes(1);
    });
  });

  describe('localStorageSyncReducer', () => {
    let mockReducer: jest.Mock;

    beforeEach(() => {
      mockReducer = jest.fn((state, _action) => state);
      mockRehydrate.mockReset();
      mockLocalStorageSync.mockReset();

      // Default: localStorageSync delegates to the base reducer
      mockLocalStorageSync.mockImplementation(() => (reducer: any) => (state: any, action: any) =>
        reducer(state, action),
      );
    });

    // --- STORAGE branch: persisted key ---

    it('should rehydrate a persisted key on STORAGE action', () => {
      const rehydrated = { mepauthenticate: { authenticated: true, token: 'abc' } };
      mockRehydrate.mockReturnValue(rehydrated);

      const wrappedReducer = localStorageSyncReducer(mockReducer);
      const result = wrappedReducer({}, new Storage('mepauthenticate'));

      expect(mockRehydrate).toHaveBeenCalledWith(['mepauthenticate'], localStorage, expect.any(Function), false);
      expect(result.mepauthenticate).toEqual({ authenticated: true, token: 'abc' });
      expect(mockReducer).not.toHaveBeenCalled();
    });

    it('should merge rehydrated state with existing state on STORAGE', () => {
      mockRehydrate.mockReturnValue({ mepauthenticate: { token: 'refreshed' } });

      const existingState = {
        mepauthenticate: { authenticated: false, extra: 'data' },
        otherSlice: { value: 1 },
      };

      const wrappedReducer = localStorageSyncReducer(mockReducer);
      const result = wrappedReducer(existingState, new Storage('mepauthenticate'));

      expect(result.mepauthenticate).toEqual({ authenticated: false, extra: 'data', token: 'refreshed' });
      expect(result.otherSlice).toEqual({ value: 1 });
    });

    it('should handle STORAGE when rehydrate returns empty (key not in storage)', () => {
      mockRehydrate.mockReturnValue({});

      const state = { mepauthenticate: { authenticated: false } };
      const wrappedReducer = localStorageSyncReducer(mockReducer);
      const result = wrappedReducer(state, new Storage('mepauthenticate'));

      // No keys to merge → state unchanged
      expect(result).toEqual(state);
    });

    it('should handle STORAGE with null state', () => {
      mockRehydrate.mockReturnValue({ mepauthenticate: { token: 'new' } });

      const wrappedReducer = localStorageSyncReducer(mockReducer);
      const result = wrappedReducer(null, new Storage('mepauthenticate'));

      expect(result.mepauthenticate).toEqual({ token: 'new' });
    });

    it('should handle STORAGE when existing slice is undefined', () => {
      mockRehydrate.mockReturnValue({ mepauthenticate: { token: 'new' } });

      const wrappedReducer = localStorageSyncReducer(mockReducer);
      const result = wrappedReducer({ other: true }, new Storage('mepauthenticate'));

      expect(result.mepauthenticate).toEqual({ token: 'new' });
      expect(result.other).toBe(true);
    });

    // --- STORAGE branch: non-persisted key (falls through) ---

    it('should fall through to localStorageSync for non-persisted STORAGE keys', () => {
      const state = { existing: true };
      mockReducer.mockReturnValue(state);

      const wrappedReducer = localStorageSyncReducer(mockReducer);
      wrappedReducer(state, new Storage('someOtherKey'));

      // Non-persisted key bypasses rehydrate and goes to localStorageSync path
      expect(mockRehydrate).not.toHaveBeenCalled();
      expect(mockLocalStorageSync).toHaveBeenCalled();
    });

    // --- UPDATE_REDUCERS / RECOMPUTE branch ---

    it('should delegate to base reducer on UPDATE_REDUCERS', () => {
      const state = { mepauthenticate: { authenticated: false } };
      const action = { type: '@ngrx/store/update-reducers' };
      mockReducer.mockReturnValue(state);

      const wrappedReducer = localStorageSyncReducer(mockReducer);
      const result = wrappedReducer(state, action);

      expect(mockReducer).toHaveBeenCalledWith(state, action);
      expect(result).toBe(state);
      expect(mockLocalStorageSync).not.toHaveBeenCalled();
    });

    it('should delegate to base reducer on RECOMPUTE', () => {
      const state = { mepauthenticate: { authenticated: false } };
      const action = { type: '@ngrx/store-devtools/recompute' };
      mockReducer.mockReturnValue(state);

      const wrappedReducer = localStorageSyncReducer(mockReducer);
      const result = wrappedReducer(state, action);

      expect(mockReducer).toHaveBeenCalledWith(state, action);
      expect(result).toBe(state);
      expect(mockLocalStorageSync).not.toHaveBeenCalled();
    });

    // --- Normal action path (localStorageSync) ---

    it('should delegate normal actions through localStorageSync wrapper', () => {
      const oldState = { mepauthenticate: { authenticated: false } };
      const newState = { mepauthenticate: { authenticated: true } };
      const action = { type: '[Test] SomeAction' };
      mockReducer.mockReturnValue(newState);

      const wrappedReducer = localStorageSyncReducer(mockReducer);
      const result = wrappedReducer(oldState, action);

      expect(mockLocalStorageSync).toHaveBeenCalledWith(
        expect.objectContaining({
          keys: expect.any(Array),
          rehydrate: true,
          removeOnUndefined: true,
          syncCondition: expect.any(Function),
        }),
      );
      expect(result).toEqual(newState);
    });

    it('should handle null state on normal action path', () => {
      const action = { type: '[Test] Action' };
      mockReducer.mockReturnValue({});

      const wrappedReducer = localStorageSyncReducer(mockReducer);
      expect(() => wrappedReducer(null, action)).not.toThrow();
    });

    it('should handle undefined state on normal action path', () => {
      const action = { type: '[Test] Action' };
      mockReducer.mockReturnValue({});

      const wrappedReducer = localStorageSyncReducer(mockReducer);
      expect(() => wrappedReducer(undefined, action)).not.toThrow();
    });

    // --- syncCondition coverage ---

    it('should configure syncCondition that detects state changes', () => {
      const oldState = { mepauthenticate: { v: 1 } };
      const newState = { mepauthenticate: { v: 99 } };
      const action = { type: '[Test] Change' };
      mockReducer.mockReturnValue(newState);

      const wrappedReducer = localStorageSyncReducer(mockReducer);
      wrappedReducer(oldState, action);

      const syncCondition = mockLocalStorageSync.mock.calls[0][0].syncCondition;
      // Different reference for mepauthenticate → should sync
      expect(syncCondition(newState)).toBe(true);
      // Same references for all keys → should not sync
      expect(syncCondition(oldState)).toBe(false);
    });

    it('should configure syncCondition that handles null nextState', () => {
      const state = { mepauthenticate: { v: 1 } };
      const action = { type: '[Test] Action' };
      mockReducer.mockReturnValue(state);

      const wrappedReducer = localStorageSyncReducer(mockReducer);
      wrappedReducer(state, action);

      const syncCondition = mockLocalStorageSync.mock.calls[0][0].syncCondition;
      expect(syncCondition(null)).toBe(true); // null?.[key] !== state[key]
      expect(syncCondition(undefined)).toBe(true);
    });
  });
});
