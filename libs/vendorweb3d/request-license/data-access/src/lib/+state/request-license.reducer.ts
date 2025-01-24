import { createReducer, on } from '@ngrx/store';
import * as requestLicenseActions from './request-license.actions';

export const REQUEST_LICENSE_FEATURE_KEY = 'requestLicense';

export interface RequestLicenseState {
  requestedLicense: boolean;
}

export interface RequestedLicensePartialState {
  readonly [REQUEST_LICENSE_FEATURE_KEY]: RequestLicenseState;
}

export const initialState: RequestLicenseState = {
  requestedLicense: false,
};

export const requestLicenseReducer = createReducer(
  initialState,
  on(requestLicenseActions.requestedLicenseEffectsInit, (state) => {
    state = { ...state };
    Object.keys(initialState).forEach((key) => {
      if (state[key] === undefined || state[key] === null) {
        state[key] = initialState[key];
      }
    });
    return state;
  }),
  on(requestLicenseActions.setRequestedLicense, (state, { value }) => {
    return {
      ...state,
      requestedLicense: value,
    };
  })
);
