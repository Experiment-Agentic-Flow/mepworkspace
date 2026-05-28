import { ClearToken, Logout } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { clearState, localStorageSyncReducer, Storage } from './app.reducer';
import * as localStorage from 'ngrx-store-localstorage';
import { Action } from '@ngrx/store';

describe('App Reducer', () => {
  class Recompute implements Action {
    readonly type = '@ngrx/store-devtools/recompute';
    constructor() {}
  }

  class TestAction implements Action {
    readonly type = 'test';
    constructor() {}
  }

  describe('clearState', () => {
    it('should set the state to undefined and call the reducer with undefined when the actionType is CLEAR_TOKEN', () => {
      const reducerSpy = jasmine.createSpy('reducer').and.returnValue({ cleared: true });
      const originalState = { test: { id: 1234 } };
      const action = new ClearToken();

      const returnedMethod = clearState(reducerSpy);
      const result = returnedMethod(originalState, action);

      expect(reducerSpy).toHaveBeenCalledWith(undefined, action);
      expect(reducerSpy).toHaveBeenCalledTimes(1);
      expect(result).toEqual({ cleared: true });
    });

    it('should pass the original state to the reducer when the actionType is not CLEAR_TOKEN', () => {
      const reducerSpy = jasmine.createSpy('reducer').and.returnValue({ preserved: true });
      const originalState = { test: { id: 1234 } };
      const action = new Logout();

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
      'customer',
      'estimates',
      'license-v3',
      'drawings',
      'scales',
      'symbolPoints',
      'userSettings',
      'styles',
      'layers',
      'orchestration',
      'applicationSettings',
      'terms',
      'feature-flags'
    ].forEach((value) =>
      it(`should call rehydrateApplicationState when actionType is storage and payload is ${value}`, () => {
        const reducer = (state, action) => state;
        const rehydrateSpy = spyOn(localStorage, 'rehydrateApplicationState').and.returnValue({ [value]: { rehydratedProp: 'value' } });

        const originalState = { test: 1234, [value]: { existingProp: 'original' } };
        const action = new Storage(value);

        const returnedMethod = localStorageSyncReducer(reducer);
        returnedMethod(originalState, action);

        expect(rehydrateSpy).toHaveBeenCalled();
      })
    );

    it('should merge the rehydrated slice with the existing state slice when the payload key is in featureKeys', () => {
      const reducer = (state, action) => state;
      const knownKey = 'mepauthenticate';
      const rehydratedSlice = { token: 'new-token' };
      const rehydrateSpy = spyOn(localStorage, 'rehydrateApplicationState').and.returnValue({ [knownKey]: rehydratedSlice });

      const originalState = { [knownKey]: { token: 'old-token', userId: 42 } };
      const action = new Storage(knownKey);

      const returnedMethod = localStorageSyncReducer(reducer);
      const newState = returnedMethod(originalState, action);

      expect(rehydrateSpy).toHaveBeenCalledWith([knownKey], jasmine.anything(), jasmine.any(Function), false);
      expect(newState[knownKey]).toEqual(jasmine.objectContaining({ token: 'new-token', userId: 42 }));
    });

    it('should call the reducer with original state and return its result when actionType is RECOMPUTE', () => {
      const reducerSpy = jasmine.createSpy('reducer').and.returnValue({ computed: true });
      const originalState = { test: { id: 1234 } };
      const action = new Recompute();

      const returnedMethod = localStorageSyncReducer(reducerSpy);
      const result = returnedMethod(originalState, action);

      expect(reducerSpy).toHaveBeenCalledWith(originalState, action);
      expect(reducerSpy).toHaveBeenCalledTimes(1);
      expect(result).toEqual({ computed: true });
    });

    it('should delegate to localStorageSync when actionType is not RECOMPUTE or Storage', () => {
      const reducerSpy = jasmine.createSpy('reducer');
      const originalState = { test: 1234 };
      const action = new TestAction();

      const returnedMethod = localStorageSyncReducer(reducerSpy);
      returnedMethod(originalState, action);

      expect(reducerSpy).toHaveBeenCalledWith(originalState, action);
    });
  });
});
