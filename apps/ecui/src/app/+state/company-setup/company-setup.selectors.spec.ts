import { ImportStatus } from '../../models/import-status.enum';
import { COMPANY_SETUP_FEATURE_KEY, CompanySetupState } from './company-setup.reducer';
import * as CompanySetupSelectors from './company-setup.selectors';

interface TestState {
  [COMPANY_SETUP_FEATURE_KEY]: CompanySetupState;
}

describe('Company Setup Selectors', () => {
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

  describe('selectShowSpinner', () => {
    it('should return showSpinner value', () => {
      const result = CompanySetupSelectors.selectShowSpinner(state);
      expect(result).toBe(false);
    });

    it('should return updated showSpinner value when state changes', () => {
      state = {
        [COMPANY_SETUP_FEATURE_KEY]: {
          ...state[COMPANY_SETUP_FEATURE_KEY],
          showSpinner: true
        }
      };
      
      const result = CompanySetupSelectors.selectShowSpinner(state);
      expect(result).toBe(true);
    });
  });
});
