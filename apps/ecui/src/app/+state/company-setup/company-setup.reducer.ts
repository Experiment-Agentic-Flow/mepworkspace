import { createReducer, on } from '@ngrx/store';
import * as CompanySetupActions from './company-setup.actions';

export const COMPANY_SETUP_FEATURE_KEY = 'companySetup';

export type ImportStatus = 'In Progress' | 'Completed' | '';

export interface CompanySetupState {
  importStatus: ImportStatus;
  importCompleted: boolean;
  showSpinner: boolean;
}

export const initialCompanySetupState: CompanySetupState = {
  importStatus: '',
  importCompleted: false, 
  showSpinner: false
};

export const companySetupReducer = createReducer(
  initialCompanySetupState,
  on(CompanySetupActions.importInProgress, () => ({
    importStatus: 'In Progress' as ImportStatus,
    importCompleted: false,
    showSpinner: true
  })),
  on(CompanySetupActions.pollImportStatus, () => ({
    importStatus: 'In Progress' as ImportStatus,
    importCompleted: false,
    showSpinner: true
  })),
  on(CompanySetupActions.importCompleted, () => ({
    importStatus: 'Completed' as ImportStatus,
    importCompleted: true,
    showSpinner: false
  })),
);
