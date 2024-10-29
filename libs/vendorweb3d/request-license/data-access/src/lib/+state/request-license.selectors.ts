import { createFeatureSelector, createSelector } from '@ngrx/store';
import { REQUEST_LICENSE_FEATURE_KEY, RequestLicenseState } from './request-license.reducer';

export const selectRequestLicenseState = createFeatureSelector<RequestLicenseState>(REQUEST_LICENSE_FEATURE_KEY);

export const selectRequestLicenseData = createSelector(selectRequestLicenseState, (state) => state.requestedLicense);

export const requestLicenseQuery = {
  selectRequestLicenseData,
};
