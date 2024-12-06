import { ClearToken, Logout } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Action } from '@ngrx/store';
import * as localStorage from 'ngrx-store-localstorage';
import { clearState, localStorageSyncReducer, Storage } from './app.reducer';

describe('App Reducer', () => {
  class Recompute implements Action {
    readonly type = '@ngrx/store-devtools/recompute';
    constructor() {}
  }

  class updateReducers implements Action {
    readonly type = '@ngrx/store-devtools/update-reducers';
    constructor() {}
  }

  class TestAction implements Action {
    readonly type = 'test';
    constructor() {}
  }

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
      'applicationSettings',
      'terms',
      'feature-flags',
    ].forEach((value) =>
      it(`should call rehydrateApplicationState if actionType is storage and payload is ${value}`, () => {
        const reducer = (state, action) => {};
        const rehydrate = {};
        rehydrate[value] = { rehydrate: true };
        const rehydrateSpy = jest.spyOn(localStorage, 'rehydrateApplicationState').mockReturnValue(rehydrate);

        const originalState = { test: 1234 };
        const action = new Storage(value);

        const returnedMethod = localStorageSyncReducer(reducer);
        const newState = returnedMethod(originalState, action);

        expect(rehydrateSpy).toHaveBeenCalled();
        expect(newState).toEqual({
          test: 1234,
          ...rehydrate,
        });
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

  it('should call the reducer if actionType is UPDATE_REDUCERS', () => {
    const reducer = (state, action) => {
      expect(state).toEqual({ test: { id: 1234 } });
    };

    const originalState = { test: { id: 1234 } };
    const action = new updateReducers();

    const returnedMethod = localStorageSyncReducer(reducer);
    returnedMethod(originalState, action);
  });
});
