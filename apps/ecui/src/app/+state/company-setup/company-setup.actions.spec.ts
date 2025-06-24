import * as CompanySetupActions from './company-setup.actions';

describe('CompanySetup Actions', () => {
  describe('importInProgress', () => {
    it('should create an action', () => {
      const action = CompanySetupActions.importInProgress();
      expect(action.type).toBe('[Company Setup] Import In Progress');
    });
  });

  describe('importCompleted', () => {
    it('should create an action', () => {
      const action = CompanySetupActions.importCompleted();
      expect(action.type).toBe('[Company Setup] Import Completed');
    });
  });

  describe('pollImportStatus', () => {
    it('should create an action', () => {
      const action = CompanySetupActions.pollImportStatus();
      expect(action.type).toBe('[Company Setup] Poll Import Status');
    });
  });
});
