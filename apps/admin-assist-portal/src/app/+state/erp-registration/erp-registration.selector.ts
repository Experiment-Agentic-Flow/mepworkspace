import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ErpRegistrationState } from './erp-registration.reducer';
import { AdminAssistPortalConstants } from '@hcworkspace/admin-assist-portal/settings/admin-assist-portal-constants';

const getErpRegistrationState = createFeatureSelector<ErpRegistrationState>(
  AdminAssistPortalConstants.ERP_REGISTRATION_FEATURE_KEY
);
const getDistributorErpRegistration = createSelector(
  getErpRegistrationState,
  (state: ErpRegistrationState) => state.distributorErpRegistration
);

export const erpRegistrationQuery = {
  getDistributorErpRegistration,
};
