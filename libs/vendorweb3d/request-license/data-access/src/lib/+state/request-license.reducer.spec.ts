import { Action } from '@ngrx/store';
import * as RequestLicenseActions from './request-license.actions';
import { initialState, requestLicenseReducer, RequestLicenseState } from './request-license.reducer';

describe('Request License Reducer', () => {
  it('should return the initial state', () => {
    const action = {} as Action;
    const result = requestLicenseReducer(
      {
        requestedLicense: false,
      },
      action
    );

    expect(result).toStrictEqual(initialState);
  });

  describe('Set Requested License', () => {
    it('should set requested license', () => {
      const action = RequestLicenseActions.setRequestedLicense({
        value: true,
      });

      const result = requestLicenseReducer(initialState, action);
      expect(result.requestedLicense).toEqual(true);
    });

    it('should set null value', () => {
      const action = RequestLicenseActions.setRequestedLicense({ value: null });
      const result = requestLicenseReducer(initialState, action);
      expect(result.requestedLicense).toBeNull();
    });
  });

  describe('Update Requested License State', () => {
    it('should update the state with the restored state', () => {
      const restoredState: RequestLicenseState = { requestedLicense: true };
      const action = RequestLicenseActions.updateRequestedLicenseState({ restoredState });
      const state = requestLicenseReducer(initialState, action);

      expect(state).toEqual({
        ...initialState,
        ...restoredState,
      });
    });
  });

  describe('resetState', () => {
    it('should reset current state to initial', () => {
      const expectedResult = { ...initialState };
      const action = RequestLicenseActions.resetState();
      const result = requestLicenseReducer(initialState, action);

      expect(result).toEqual(expectedResult);
    });
  });
});
