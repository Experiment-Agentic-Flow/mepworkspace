import { createReducer, on } from '@ngrx/store';
import * as CompanySetupActions from './company-setup.actions';

export const COMPANY_SETUP_FEATURE_KEY = 'companySetup';

export type ImportStatus = 'In Progress' | 'Completed' | '';

export interface CompanySetupState {
  costLibraryImportStatus: ImportStatus;
  unitsImportStatus?: ImportStatus;
  importCompleted: boolean;
  showSpinner: boolean;
}

export const initialCompanySetupState: CompanySetupState = {
  costLibraryImportStatus: '',
  unitsImportStatus: '',
  importCompleted: false, 
  showSpinner: false
};

export const companySetupReducer = createReducer(
  initialCompanySetupState,
  on(CompanySetupActions.importInProgress, (state) => ({
    ...state,
    costLibraryImportStatus: 'In Progress' as ImportStatus,
    importCompleted: false,
    showSpinner: true
  })),
  on(CompanySetupActions.pollImportStatusCostLibrary, (state) => ({
    ...state,
    costLibraryImportStatus: 'In Progress' as ImportStatus,
    importCompleted: false,
    showSpinner: true
  })),
  on(CompanySetupActions.pollImportStatusUnits, (state) => ({
    ...state,
    unitsImportStatus: 'In Progress' as ImportStatus,
    importCompleted: false,
    showSpinner: true
  })),
  on(CompanySetupActions.costLibraryImportCompleted, (state) => {
    const bothCompleted = state.unitsImportStatus === 'Completed';
    return {
      ...state,
      costLibraryImportStatus: 'Completed' as ImportStatus,
      importCompleted: bothCompleted,
      showSpinner: !bothCompleted
    };
  }),
  on(CompanySetupActions.unitsImportCompleted, (state) => {
    const bothCompleted = state.costLibraryImportStatus === 'Completed';
    return {
      ...state,
      unitsImportStatus: 'Completed' as ImportStatus,
      importCompleted: bothCompleted,
      showSpinner: !bothCompleted
    };
  }),
  on(CompanySetupActions.importCompleted, (state) => ({
    ...state,
    costLibraryImportStatus: 'Completed' as ImportStatus,
    unitsImportStatus: 'Completed' as ImportStatus,
    importCompleted: true,
    showSpinner: false
  })),
);
