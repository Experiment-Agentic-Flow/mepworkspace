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

  describe('costLibraryImportCompleted', () => {
    it('should create an action', () => {
      const action = CompanySetupActions.costLibraryImportCompleted();
      expect(action.type).toBe('[Company Setup] Cost Library Import Completed');
    });
  });

  describe('unitsImportCompleted', () => {
    it('should create an action', () => {
      const action = CompanySetupActions.unitsImportCompleted();
      expect(action.type).toBe('[Company Setup] Units Import Completed');
    });
  });

  describe('pollImportStatus', () => {
    it('should create an action', () => {
      const action = CompanySetupActions.pollImportStatus();
      expect(action.type).toBe('[Company Setup] Poll Import Status');
    });
  });

  describe('pollImportStatusCostLibrary', () => {
    it('should create an action', () => {
      const action = CompanySetupActions.pollCostLibraryStatus();
      expect(action.type).toBe('[Company Setup] Poll Import Status Cost Library');
    });
  });

  describe('pollImportStatusUnits', () => {
    it('should create an action', () => {
      const action = CompanySetupActions.pollUnitsStatus();
      expect(action.type).toBe('[Company Setup] Poll Import Status Units');
    });
  });
});
