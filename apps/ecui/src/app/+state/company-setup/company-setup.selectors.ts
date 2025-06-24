import { createFeatureSelector, createSelector } from '@ngrx/store';
import { COMPANY_SETUP_FEATURE_KEY, CompanySetupState } from './company-setup.reducer';

// Feature selector
export const selectCompanySetupState = createFeatureSelector<CompanySetupState>(COMPANY_SETUP_FEATURE_KEY);

export const selectImportCompleted = createSelector(
  selectCompanySetupState,
  (state: CompanySetupState) => state.importCompleted
);

export const selectShowSpinner = createSelector(
  selectCompanySetupState,
  (state: CompanySetupState) => state.showSpinner
);