import { companySetupReducer, initialCompanySetupState } from './company-setup.reducer';
import * as CompanySetupActions from './company-setup.actions';

describe('Company Setup Reducer', () => {
  describe('undefined action', () => {
    it('should return the default state', () => {
      const action = { type: 'NOOP' } as any;
      const result = companySetupReducer(undefined, action);
      
      expect(result).toEqual(initialCompanySetupState);
    });
  });

  describe('importInProgress action', () => {
    it('should set importStatus to In Progress and showSpinner to true', () => {
      const action = CompanySetupActions.importInProgress();
      const result = companySetupReducer(initialCompanySetupState, action);
      
      expect(result.importStatus).toEqual('In Progress');
      expect(result.importCompleted).toEqual(false);
      expect(result.showSpinner).toEqual(true);
    });
  });

  describe('pollImportStatus action', () => {
    it('should maintain importStatus as In Progress and showSpinner as true', () => {
      const action = CompanySetupActions.pollImportStatus();
      const result = companySetupReducer(initialCompanySetupState, action);
      
      expect(result.importStatus).toEqual('In Progress');
      expect(result.importCompleted).toEqual(false);
      expect(result.showSpinner).toEqual(true);
    });
  });

  describe('importCompleted action', () => {
    it('should set importStatus to Completed, importCompleted to true, and showSpinner to false', () => {
      const action = CompanySetupActions.importCompleted();
      const result = companySetupReducer(initialCompanySetupState, action);
      
      expect(result.importStatus).toEqual('Completed');
      expect(result.importCompleted).toEqual(true);
      expect(result.showSpinner).toEqual(false);
    });
  });
});
