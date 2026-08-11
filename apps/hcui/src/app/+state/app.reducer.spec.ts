import { MepAuthenticateActionTypes } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Action } from '@ngrx/store';
import * as localStorage from 'ngrx-store-localstorage';
import { clearState, localStorageSyncReducer, Storage } from './app.reducer';

describe('App Reducer', () => {
  class Recompute implements Action {
    readonly type = '@ngrx/store-devtools/recompute';
    constructor() {}
  }

  class UpdateReducers implements Action {
    readonly type = '@ngrx/store/update-reducers';
    constructor() {}
  }

  class TestAction implements Action {
    readonly type = 'test';
    constructor() {}
  }

  afterEach(() => {
    // localStorageSync/rehydrateApplicationState are spied (not mocked out entirely) in several tests below;
    // restore them after every test so accumulated mock.calls history from one test never leaks into another.
    jest.restoreAllMocks();
  });

  describe('clearState', () => {
    it('should set the state keys to undefined if the actionType is CLEAR_TOKEN, without mutating the original state', () => {
      const result = {
        mepauthenticate: undefined,
        terms: undefined,
        workBreakdownStructures: undefined,
        orchestration: undefined,
        estimateTakeoff: undefined,
        scales: undefined,
        symbolPoints: undefined,
        userSettings: undefined,
        styles: undefined,
        projects: undefined,
        layers: undefined,
      };

      const reducerSpy = jest.fn((state) => state);

      const originalState = {
        mepauthenticate: true,
        terms: true,
        workBreakdownStructures: true,
        orchestration: true,
        estimateTakeoff: true,
        scales: true,
        symbolPoints: true,
        userSettings: true,
        styles: true,
        projects: true,
        layers: true,
      };

      const action = {
        type: MepAuthenticateActionTypes.CLEAR_TOKEN,
      };
      const returnedMethod = clearState(reducerSpy);

      returnedMethod(originalState, action);

      expect(reducerSpy).toHaveBeenCalledWith(expect.objectContaining(result), action);

      const clearedState = reducerSpy.mock.calls[0][0];
      expect(clearedState).not.toBe(originalState);
      expect(originalState).toEqual(
        expect.objectContaining({
          mepauthenticate: true,
          terms: true,
          workBreakdownStructures: true,
          orchestration: true,
          estimateTakeoff: true,
          scales: true,
          symbolPoints: true,
          userSettings: true,
          styles: true,
          projects: true,
          layers: true,
        })
      );
    });

    it('should pass the original state reference unchanged to the reducer when the actionType is not CLEAR_TOKEN', () => {
      const reducerSpy = jest.fn().mockReturnValue({ preserved: true });
      const originalState = { test: { id: 1234 } };
      const action = { type: 'other' };

      const returnedMethod = clearState(reducerSpy);
      const result = returnedMethod(originalState, action);

      expect(reducerSpy).toHaveBeenCalledWith(originalState, action);
      expect(reducerSpy).toHaveBeenCalledTimes(1);
      expect(result).toEqual({ preserved: true });
    });
  });

  describe('localStorageSyncReducer', () => {
    [
      'mepauthenticate',
      'mcaa',
      'customer',
      'license-v3',
      'terms',
      'workBreakdownStructures',
      'orchestration',
      'estimateTakeoff',
      'scales',
      'symbolPoints',
      'userSettings',
      'styles',
      'projects',
      'layers',
      'feature-flags',
      'estimates',
      'drawings',
      'applicationSettings',
    ].forEach((value) =>
      it(`should call rehydrateApplicationState when actionType is storage and payload is ${value}`, () => {
        const reducer = (state) => state;
        const rehydrateSpy = jest
          .spyOn(localStorage, 'rehydrateApplicationState')
          .mockReturnValue({ [value]: { rehydratedProp: 'value' } });

        const originalState = { test: 1234, [value]: { existingProp: 'original' } };
        const action = new Storage(value);

        const returnedMethod = localStorageSyncReducer(reducer);
        returnedMethod(originalState, action);

        expect(rehydrateSpy).toHaveBeenCalled();
      })
    );

    it('should merge the rehydrated slice with the existing state slice when the payload key is in featureKeys', () => {
      const reducer = (state) => state;
      const knownKey = 'mepauthenticate';
      const rehydratedSlice = { token: 'new-token' };
      const rehydrateSpy = jest
        .spyOn(localStorage, 'rehydrateApplicationState')
        .mockReturnValue({ [knownKey]: rehydratedSlice });

      const originalState = { [knownKey]: { token: 'old-token', userId: 42 } };
      const action = new Storage(knownKey);

      const returnedMethod = localStorageSyncReducer(reducer);
      const newState = returnedMethod(originalState, action);

      expect(rehydrateSpy).toHaveBeenCalledWith([knownKey], expect.anything(), expect.any(Function), false);
      expect(newState[knownKey]).toEqual(expect.objectContaining({ token: 'new-token', userId: 42 }));
    });

    it('should call the reducer with the original state and return its result when actionType is UPDATE_REDUCERS', () => {
      const reducerSpy = jest.fn().mockReturnValue({ computed: true });
      const originalState = { test: { id: 1234 } };
      const action = new UpdateReducers();

      const returnedMethod = localStorageSyncReducer(reducerSpy);
      const result = returnedMethod(originalState, action);

      expect(reducerSpy).toHaveBeenCalledWith(originalState, action);
      expect(reducerSpy).toHaveBeenCalledTimes(1);
      expect(result).toEqual({ computed: true });
    });

    it('should call the reducer with the original state and return its result when actionType is RECOMPUTE', () => {
      const reducerSpy = jest.fn().mockReturnValue({ computed: true });
      const originalState = { test: { id: 1234 } };
      const action = new Recompute();

      const returnedMethod = localStorageSyncReducer(reducerSpy);
      const result = returnedMethod(originalState, action);

      expect(reducerSpy).toHaveBeenCalledWith(originalState, action);
      expect(reducerSpy).toHaveBeenCalledTimes(1);
      expect(result).toEqual({ computed: true });
    });

    it('should construct the localStorageSync-wrapped reducer exactly once and reuse it across multiple dispatched actions', () => {
      const localStorageSyncSpy = jest.spyOn(localStorage, 'localStorageSync');
      const reducer = jest.fn((state) => state);

      const returnedMethod = localStorageSyncReducer(reducer);

      returnedMethod({ mepauthenticate: { a: 1 } }, new TestAction());
      returnedMethod({ mepauthenticate: { a: 2 } }, new TestAction());
      returnedMethod({ mepauthenticate: { a: 3 } }, new TestAction());

      expect(localStorageSyncSpy).toHaveBeenCalledTimes(1);
    });

    it('should evaluate syncCondition against the state passed into the current invocation, not a stale closure-captured value', () => {
      const localStorageSyncSpy = jest.spyOn(localStorage, 'localStorageSync');
      const reducer = jest.fn((state) => state);

      const returnedMethod = localStorageSyncReducer(reducer);

      // syncCondition compares nextState[key] against previousState[key] by reference, so reuse the same
      // state object references across assertions rather than newly-literal (but deeply-equal) objects.
      const stateA = { mepauthenticate: { a: 1 } };
      const stateB = { mepauthenticate: { a: 2 } };
      const stateC = { mepauthenticate: { a: 3 } };

      returnedMethod(stateA, new TestAction());
      const { syncCondition } = localStorageSyncSpy.mock.calls[0][0];

      // After the first dispatch, previousState is stateA.
      expect(syncCondition(stateB)).toBe(true);
      expect(syncCondition(stateA)).toBe(false);

      returnedMethod(stateB, new TestAction());

      // previousState is now updated to stateB, reflecting the most recent invocation, not the
      // construction-time value.
      expect(syncCondition(stateB)).toBe(false);
      expect(syncCondition(stateC)).toBe(true);
    });

    it('should delegate to the memoized localStorageSync-wrapped reducer when actionType is not STORAGE, UPDATE_REDUCERS, or RECOMPUTE', () => {
      const reducerSpy = jest.fn();
      const originalState = { test: 1234 };
      const action = new TestAction();

      const returnedMethod = localStorageSyncReducer(reducerSpy);
      returnedMethod(originalState, action);

      expect(reducerSpy).toHaveBeenCalledWith(originalState, action);
    });
  });
});
