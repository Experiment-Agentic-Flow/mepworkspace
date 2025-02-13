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

const emptyStateCopy: RequestLicenseState = {
  requestedLicense: false,
};

export const requestLicenseReducer = createReducer(
  initialState,
  on(requestLicenseActions.updateRequestedLicenseState, (state, { restoredState }) => ({
    ...state,
    ...restoredState,
  })),
  on(requestLicenseActions.setRequestedLicense, (state, { value }) => {
    return {
      ...state,
      requestedLicense: value,
    };
  }),
  on(requestLicenseActions.resetState, () => {
    return emptyStateCopy;
  })
);
