import { COMPANY_SETUP_FEATURE_KEY, CompanySetupState } from './company-setup.reducer';
import * as CompanySetupSelectors from './company-setup.selectors';

describe('Company Setup Selectors', () => {
  let state: { [COMPANY_SETUP_FEATURE_KEY]: CompanySetupState };

  beforeEach(() => {
    state = {
      [COMPANY_SETUP_FEATURE_KEY]: {
        importStatus: 'Completed',
        importCompleted: true,
        showSpinner: false
      }
    };
  });

  describe('selectCompanySetupState', () => {
    it('should select the CompanySetup state', () => {
      const result = CompanySetupSelectors.selectCompanySetupState(state);
      expect(result).toEqual(state[COMPANY_SETUP_FEATURE_KEY]);
    });
  });

  describe('selectShowSpinner', () => {
    it('should select the showSpinner flag', () => {
       let state = {
      [COMPANY_SETUP_FEATURE_KEY]: {
        showSpinner: true
      }};
      const result = CompanySetupSelectors.selectShowSpinner(state);
      expect(result).toEqual(true);
    });
  });

  it('selectShowSpinner should return true', () => {
    let state = {
      [COMPANY_SETUP_FEATURE_KEY]: {
        showSpinner: true
    }};
    const result = CompanySetupSelectors.selectShowSpinner(state);
    expect(result).toEqual(true);
  });
});
