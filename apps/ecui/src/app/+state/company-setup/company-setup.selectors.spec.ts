import { ImportStatus } from '../../models/import-status.enum';
import { COMPANY_SETUP_FEATURE_KEY, CompanySetupState } from './company-setup.reducer';
import * as CompanySetupSelectors from './company-setup.selectors';

interface TestState {
  [COMPANY_SETUP_FEATURE_KEY]: CompanySetupState;
}

describe('CompanySetupSelectors', () => {
  let state: TestState;

  beforeEach(() => {
    state = {
      [COMPANY_SETUP_FEATURE_KEY]: {
        costLibraryImportStatus: ImportStatus.COMPLETED,
        unitsImportStatus: ImportStatus.COMPLETED,
        importCompleted: true,
        showSpinner: false
      }
    };
  });

  describe('selectCompanySetupState', () => {
    it('should return the full company setup state slice when accessed from root state', () => {
      const result = CompanySetupSelectors.selectCompanySetupState(state);

      expect(result.costLibraryImportStatus).toBe(ImportStatus.COMPLETED);
      expect(result.unitsImportStatus).toBe(ImportStatus.COMPLETED);
      expect(result.importCompleted).toBeTrue();
      expect(result.showSpinner).toBeFalse();
    });
  });

  describe('selectShowSpinner', () => {
    it('should return false when showSpinner is false in state', () => {
      const result = CompanySetupSelectors.selectShowSpinner(state);

      expect(result).toBeFalse();
    });

    it('should return true when showSpinner is true in state', () => {
      state = {
        [COMPANY_SETUP_FEATURE_KEY]: {
          ...state[COMPANY_SETUP_FEATURE_KEY],
          showSpinner: true
        }
      };

      const result = CompanySetupSelectors.selectShowSpinner(state);

      expect(result).toBeTrue();
    });
  });

  describe('selectImportCompleted', () => {
    it('should return true when importCompleted is true in state', () => {
      const result = CompanySetupSelectors.selectImportCompleted(state);

      expect(result).toBeTrue();
    });

    it('should return false when importCompleted is false in state', () => {
      state = {
        [COMPANY_SETUP_FEATURE_KEY]: {
          ...state[COMPANY_SETUP_FEATURE_KEY],
          importCompleted: false
        }
      };

      const result = CompanySetupSelectors.selectImportCompleted(state);

      expect(result).toBeFalse();
    });
  });

});
