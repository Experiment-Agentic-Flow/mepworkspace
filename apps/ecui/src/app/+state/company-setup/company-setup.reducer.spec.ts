import { companySetupReducer, initialCompanySetupState, CompanySetupState } from './company-setup.reducer';
import * as CompanySetupActions from './company-setup.actions';
import { ImportStatus } from '../../models/import-status.enum';

describe('CompanySetupReducer', () => {
  describe('unknown action', () => {
    it('should return the initial state when action is unknown', () => {
      const action = { type: 'unknown' } as any;
      const result = companySetupReducer(undefined, action);

      expect(result).toEqual(initialCompanySetupState);
      expect(result.costLibraryImportStatus).toBe(ImportStatus.NONE);
      expect(result.unitsImportStatus).toBe(ImportStatus.NONE);
      expect(result.importCompleted).toBeFalse();
      expect(result.showSpinner).toBeFalse();
    });

    it('should not mutate the state when action is unknown', () => {
      const state: CompanySetupState = { ...initialCompanySetupState };
      const action = { type: 'unknown' } as any;
      companySetupReducer(state, action);

      expect(state).toEqual(initialCompanySetupState);
    });
  });

  describe('importInProgress', () => {
    it('should set costLibraryImportStatus to IN_PROGRESS and enable spinner when action is dispatched', () => {
      const initialState: CompanySetupState = {
        ...initialCompanySetupState,
        unitsImportStatus: ImportStatus.NONE
      };
      const action = CompanySetupActions.importInProgress();
      const result = companySetupReducer(initialState, action);

      expect(result.costLibraryImportStatus).toBe(ImportStatus.IN_PROGRESS);
      expect(result.unitsImportStatus).toBe(ImportStatus.NONE);
      expect(result.importCompleted).toBeFalse();
      expect(result.showSpinner).toBeTrue();
    });

    it('should not mutate the original state when importInProgress is dispatched', () => {
      const initialState: CompanySetupState = { ...initialCompanySetupState };
      const action = CompanySetupActions.importInProgress();
      const result = companySetupReducer(initialState, action);

      expect(result).not.toBe(initialState);
      expect(initialState.costLibraryImportStatus).toBe(ImportStatus.NONE);
    });
  });

  describe('pollCostLibraryStatus', () => {
    it('should set costLibraryImportStatus to IN_PROGRESS and enable spinner when action is dispatched', () => {
      const initialState: CompanySetupState = {
        ...initialCompanySetupState,
        unitsImportStatus: ImportStatus.NONE
      };
      const action = CompanySetupActions.pollCostLibraryStatus();
      const result = companySetupReducer(initialState, action);

      expect(result.costLibraryImportStatus).toBe(ImportStatus.IN_PROGRESS);
      expect(result.unitsImportStatus).toBe(ImportStatus.NONE);
      expect(result.importCompleted).toBeFalse();
      expect(result.showSpinner).toBeTrue();
    });

    it('should not mutate the original state when pollCostLibraryStatus is dispatched', () => {
      const initialState: CompanySetupState = { ...initialCompanySetupState };
      const action = CompanySetupActions.pollCostLibraryStatus();
      const result = companySetupReducer(initialState, action);

      expect(result).not.toBe(initialState);
      expect(initialState.costLibraryImportStatus).toBe(ImportStatus.NONE);
    });
  });

  describe('pollUnitsStatus', () => {
    it('should set unitsImportStatus to IN_PROGRESS and enable spinner when action is dispatched', () => {
      const initialState: CompanySetupState = {
        ...initialCompanySetupState,
        costLibraryImportStatus: ImportStatus.NONE
      };
      const action = CompanySetupActions.pollUnitsStatus();
      const result = companySetupReducer(initialState, action);

      expect(result.unitsImportStatus).toBe(ImportStatus.IN_PROGRESS);
      expect(result.costLibraryImportStatus).toBe(ImportStatus.NONE);
      expect(result.importCompleted).toBeFalse();
      expect(result.showSpinner).toBeTrue();
    });

    it('should not mutate the original state when pollUnitsStatus is dispatched', () => {
      const initialState: CompanySetupState = { ...initialCompanySetupState };
      const action = CompanySetupActions.pollUnitsStatus();
      const result = companySetupReducer(initialState, action);

      expect(result).not.toBe(initialState);
      expect(initialState.unitsImportStatus).toBe(ImportStatus.NONE);
    });
  });

  describe('costLibraryImportCompleted', () => {
    it('should set costLibraryImportStatus to COMPLETED with spinner still active when units import is not completed', () => {
      const initialState: CompanySetupState = {
        ...initialCompanySetupState,
        unitsImportStatus: ImportStatus.IN_PROGRESS
      };
      const action = CompanySetupActions.costLibraryImportCompleted();
      const result = companySetupReducer(initialState, action);

      expect(result.costLibraryImportStatus).toBe(ImportStatus.COMPLETED);
      expect(result.unitsImportStatus).toBe(ImportStatus.IN_PROGRESS);
      expect(result.importCompleted).toBeFalse();
      expect(result.showSpinner).toBeTrue();
    });

    it('should set costLibraryImportStatus to COMPLETED and mark overall import as completed when units import is already completed', () => {
      const initialState: CompanySetupState = {
        ...initialCompanySetupState,
        unitsImportStatus: ImportStatus.COMPLETED
      };
      const action = CompanySetupActions.costLibraryImportCompleted();
      const result = companySetupReducer(initialState, action);

      expect(result.costLibraryImportStatus).toBe(ImportStatus.COMPLETED);
      expect(result.unitsImportStatus).toBe(ImportStatus.COMPLETED);
      expect(result.importCompleted).toBeTrue();
      expect(result.showSpinner).toBeFalse();
    });
  });

  describe('unitsImportCompleted', () => {
    it('should set unitsImportStatus to COMPLETED with spinner still active when cost library import is not completed', () => {
      const initialState: CompanySetupState = {
        ...initialCompanySetupState,
        costLibraryImportStatus: ImportStatus.IN_PROGRESS
      };
      const action = CompanySetupActions.unitsImportCompleted();
      const result = companySetupReducer(initialState, action);

      expect(result.unitsImportStatus).toBe(ImportStatus.COMPLETED);
      expect(result.costLibraryImportStatus).toBe(ImportStatus.IN_PROGRESS);
      expect(result.importCompleted).toBeFalse();
      expect(result.showSpinner).toBeTrue();
    });

    it('should set unitsImportStatus to COMPLETED and mark overall import as completed when cost library import is already completed', () => {
      const initialState: CompanySetupState = {
        ...initialCompanySetupState,
        costLibraryImportStatus: ImportStatus.COMPLETED
      };
      const action = CompanySetupActions.unitsImportCompleted();
      const result = companySetupReducer(initialState, action);

      expect(result.unitsImportStatus).toBe(ImportStatus.COMPLETED);
      expect(result.costLibraryImportStatus).toBe(ImportStatus.COMPLETED);
      expect(result.importCompleted).toBeTrue();
      expect(result.showSpinner).toBeFalse();
    });
  });

  describe('importCompleted', () => {
    it('should mark both imports as COMPLETED and disable spinner when action is dispatched', () => {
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
      expect(result.importCompleted).toBeTrue();
      expect(result.showSpinner).toBeFalse();
    });

    it('should not mutate the original state when importCompleted is dispatched', () => {
      const initialState: CompanySetupState = {
        ...initialCompanySetupState,
        costLibraryImportStatus: ImportStatus.IN_PROGRESS,
        unitsImportStatus: ImportStatus.IN_PROGRESS,
        showSpinner: true
      };
      const action = CompanySetupActions.importCompleted();
      const result = companySetupReducer(initialState, action);

      expect(result).not.toBe(initialState);
      expect(initialState.costLibraryImportStatus).toBe(ImportStatus.IN_PROGRESS);
      expect(initialState.showSpinner).toBeTrue();
    });
  });
});
