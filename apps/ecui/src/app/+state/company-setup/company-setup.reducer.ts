import { createReducer, on } from '@ngrx/store';
import * as CompanySetupActions from './company-setup.actions';
import { ImportStatus } from '../../models/import-status.enum';

export const COMPANY_SETUP_FEATURE_KEY = 'companySetup';


export interface CompanySetupState {
  costLibraryImportStatus: ImportStatus;
  unitsImportStatus: ImportStatus;
  importCompleted: boolean;
}

export const initialCompanySetupState: CompanySetupState = {
  costLibraryImportStatus: ImportStatus.NONE,
  unitsImportStatus: ImportStatus.NONE,
  importCompleted: false,
};

export const companySetupReducer = createReducer(
  initialCompanySetupState,
  on(CompanySetupActions.importInProgress, (state) => ({
    ...state,
    costLibraryImportStatus: ImportStatus.IN_PROGRESS,
    unitsImportStatus: ImportStatus.IN_PROGRESS,
    importCompleted: false,
  })),
  on(CompanySetupActions.pollCostLibraryStatus, (state) => ({
    ...state,
    costLibraryImportStatus: ImportStatus.IN_PROGRESS,
    importCompleted: false,
  })),
  on(CompanySetupActions.pollUnitsStatus, (state) => ({
    ...state,
    unitsImportStatus: ImportStatus.IN_PROGRESS,
    importCompleted: false,
  })),
  on(CompanySetupActions.costLibraryImportCompleted, (state) => {
    const bothCompleted = state.unitsImportStatus === ImportStatus.COMPLETED;
    return {
      ...state,
      costLibraryImportStatus: ImportStatus.COMPLETED,
      importCompleted: bothCompleted,
    };
  }),
  on(CompanySetupActions.unitsImportCompleted, (state) => {
    const bothCompleted = state.costLibraryImportStatus === ImportStatus.COMPLETED;
    return {
      ...state,
      unitsImportStatus: ImportStatus.COMPLETED,
      importCompleted: bothCompleted,
    };
  }),
  on(CompanySetupActions.importCompleted, (state) => ({
    ...state,
    costLibraryImportStatus: ImportStatus.COMPLETED,
    unitsImportStatus: ImportStatus.COMPLETED,
    importCompleted: true,
  })),
);
