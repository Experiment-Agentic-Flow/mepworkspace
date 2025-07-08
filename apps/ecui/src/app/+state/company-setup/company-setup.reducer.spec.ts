import { companySetupReducer, initialCompanySetupState, CompanySetupState } from './company-setup.reducer';
import * as CompanySetupActions from './company-setup.actions';
import { ImportStatus } from '../../models/import-status.enum';

describe('Company Setup Reducer', () => {
  describe('undefined action', () => {
    it('should return the default state', () => {
      const action = { type: 'default' } as any;
      const result = companySetupReducer(undefined, action);
      
      expect(result).toEqual(initialCompanySetupState);
    });
  });

  describe('importInProgress action', () => {
    it('should set costLibraryImportStatus to In Progress and enable spinner', () => {
      const initialState: CompanySetupState = { ...initialCompanySetupState };
      const action = CompanySetupActions.importInProgress();
      const result = companySetupReducer(initialState, action);

      expect(result.costLibraryImportStatus).toBe(ImportStatus.IN_PROGRESS);
      expect(result.importCompleted).toBe(false);
      expect(result.showSpinner).toBe(true);
    });
  });

  describe('pollImportStatusCostLibrary action', () => {
    it('should set costLibraryImportStatus to In Progress and enable spinner', () => {
      const initialState: CompanySetupState = { ...initialCompanySetupState };
      const action = CompanySetupActions.pollCostLibraryStatus();
      const result = companySetupReducer(initialState, action);

      expect(result.costLibraryImportStatus).toBe(ImportStatus.IN_PROGRESS);
      expect(result.importCompleted).toBe(false);
      expect(result.showSpinner).toBe(true);
    });
  });

  describe('pollImportStatusUnits action', () => {
    it('should set unitsImportStatus to In Progress and enable spinner', () => {
      const initialState: CompanySetupState = { ...initialCompanySetupState };
      const action = CompanySetupActions.pollUnitsStatus();
      const result = companySetupReducer(initialState, action);

      expect(result.unitsImportStatus).toBe(ImportStatus.IN_PROGRESS);
      expect(result.importCompleted).toBe(false);
      expect(result.showSpinner).toBe(true);
    });
  });

  describe('costLibraryImportCompleted action', () => {
    it('should set costLibraryImportStatus to Completed with spinner still active when units import is not completed', () => {
      const initialState: CompanySetupState = {
        ...initialCompanySetupState,
        unitsImportStatus: ImportStatus.IN_PROGRESS
      };
      const action = CompanySetupActions.costLibraryImportCompleted();
      const result = companySetupReducer(initialState, action);

      expect(result.costLibraryImportStatus).toBe(ImportStatus.COMPLETED);
      expect(result.importCompleted).toBe(false);
      expect(result.showSpinner).toBe(true);
    });

    it('should set costLibraryImportStatus to Completed and mark import as completed when units import is already completed', () => {
      const initialState: CompanySetupState = {
        ...initialCompanySetupState,
        unitsImportStatus: ImportStatus.COMPLETED
      };
      const action = CompanySetupActions.costLibraryImportCompleted();
      const result = companySetupReducer(initialState, action);

      expect(result.costLibraryImportStatus).toBe(ImportStatus.COMPLETED);
      expect(result.importCompleted).toBe(true);
      expect(result.showSpinner).toBe(false);
    });
  });

  describe('unitsImportCompleted action', () => {
    it('should set unitsImportStatus to Completed with spinner still active when cost library import is not completed', () => {
      const initialState: CompanySetupState = {
        ...initialCompanySetupState,
        costLibraryImportStatus: ImportStatus.IN_PROGRESS
      };
      const action = CompanySetupActions.unitsImportCompleted();
      const result = companySetupReducer(initialState, action);

      expect(result.unitsImportStatus).toBe(ImportStatus.COMPLETED);
      expect(result.importCompleted).toBe(false);
      expect(result.showSpinner).toBe(true);
    });

    it('should set unitsImportStatus to Completed and mark import as completed when cost library import is already completed', () => {
      const initialState: CompanySetupState = {
        ...initialCompanySetupState,
        costLibraryImportStatus: ImportStatus.COMPLETED
      };
      const action = CompanySetupActions.unitsImportCompleted();
      const result = companySetupReducer(initialState, action);

      expect(result.unitsImportStatus).toBe(ImportStatus.COMPLETED);
      expect(result.importCompleted).toBe(true);
      expect(result.showSpinner).toBe(false);
    });
  });

  describe('importCompleted action', () => {
    it('should mark both imports as completed and disable spinner', () => {
      const initialState: CompanySetupState = {
        ...initialCompanySetupState,
        costLibraryImportStatus: ImportStatus.IN_PROGRESS,
        unitsImportStatus: ImportStatus.IN_PROGRESS,
        showSpinner: true
      };
      const action = CompanySetupActions.importCompleted();
      const result = companySetupReducer(initialState, action);

      expect(result.costLibraryImportStatus).toBe(ImportStatus.COMPLETED);
      expect(result.unitsImportStatus).toBe(ImportStatus.COMPLETED);
      expect(result.importCompleted).toBe(true);
      expect(result.showSpinner).toBe(false);
    });
  });
});
