import { Logout } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { busyReducer, clearState, localStorageSyncReducer, Storage, ClearToken } from './app.reducer';
import * as localStorage from 'ngrx-store-localstorage';
import { Action } from '@ngrx/store';
import { AppBusy } from './app.actions';

describe('App Reducer', () => {
  class Recompute implements Action {
    readonly type = '@ngrx/store-devtools/recompute';
    constructor() {}
  }

  class TestAction implements Action {
    readonly type = 'test';
    constructor() {}
  }

  let token = new ClearToken();

  busyReducer(false, new AppBusy(true));

  describe('clearState', () => {
    it('should set the state to undefined if the actionType is CLEAR_TOKEN', () => {
      const reducer = (state, action) => {
        expect(state).toBeUndefined();
      };

      const originalState = { test: { id: 1234 } };
      const action = new ClearToken();

      const returnedMethod = clearState(reducer);
      returnedMethod(originalState, action);
    });
  });

  it('should not set the state to undefined if the actionType is not CLEAR_TOKEN', () => {
    const reducer = (state, action) => {
      expect(state).toEqual({ test: { id: 1234 } });
    };

    const originalState = { test: { id: 1234 } };
    const action = new Logout();

    const returnedMethod = clearState(reducer);
    returnedMethod(originalState, action);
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
      it(`should call rehydrateApplicationState if actionType is storage and payload is ${value}`, () => {
        const reducer = (state, action) => {};
        const rehydrateSpy = spyOn(localStorage, 'rehydrateApplicationState').and.returnValue({ rehydrate: true });

        const originalState = { test: 1234 };
        const action = new Storage(value);

        const returnedMethod = localStorageSyncReducer(reducer);
        const newState = returnedMethod(originalState, action);

        expect(rehydrateSpy).toHaveBeenCalled();
      })
    );
  });

  it('should call the reducer if actionType is RECOMPUTE', () => {
    const reducer = (state, action) => {
      expect(state).toEqual({ test: { id: 1234 } });
    };

    const originalState = { test: { id: 1234 } };
    const action = new Recompute();

    const returnedMethod = localStorageSyncReducer(reducer);
    returnedMethod(originalState, action);
  });

  it('should call localStorageSync if actionType is not RECOMPUTE or Storage', () => {
    const reducer = (state, action) => {
      expect(action.type).toEqual('test');
    };

    const originalState = { test: 1234 };
    const action = new TestAction();

    const returnedMethod = localStorageSyncReducer(reducer);
    returnedMethod(originalState, action);
  });
});
