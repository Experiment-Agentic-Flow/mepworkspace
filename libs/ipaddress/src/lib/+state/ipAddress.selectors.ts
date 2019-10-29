import { IpAddressState, IPADDRESS_FEATURE_KEY } from './ipaddress.reducer';
import { createFeatureSelector, createSelector } from '@ngrx/store';

const getIpAddressState = createFeatureSelector<IpAddressState>(IPADDRESS_FEATURE_KEY);

const getIpAddress = createSelector(
  getIpAddressState,
  (state: IpAddressState) => (state ? state.ipAddress : null)
);

export const ipAddressQuery = {
  getIpAddress
};
