import * as CompanySetupActions from './company-setup.actions';

describe('CompanySetup Actions', () => {
  describe('importInProgress', () => {
    it('should create action with correct type when called', () => {
      const action = CompanySetupActions.importInProgress();
      expect(action.type).toBe('[Company Setup] Import In Progress');
      expect(action).toEqual(jasmine.objectContaining({ type: '[Company Setup] Import In Progress' }));
    });

    it('should produce a new action instance on each call', () => {
      const action1 = CompanySetupActions.importInProgress();
      const action2 = CompanySetupActions.importInProgress();
      expect(action1).not.toBe(action2);
      expect(action1.type).toBe(action2.type);
    });
  });

  describe('importCompleted', () => {
    it('should create action with correct type when called', () => {
      const action = CompanySetupActions.importCompleted();
      expect(action.type).toBe('[Company Setup] Import Completed');
      expect(action).toEqual(jasmine.objectContaining({ type: '[Company Setup] Import Completed' }));
    });
  });

  describe('costLibraryImportCompleted', () => {
    it('should create action with correct type when called', () => {
      const action = CompanySetupActions.costLibraryImportCompleted();
      expect(action.type).toBe('[Company Setup] Cost Library Import Completed');
      expect(action).toEqual(jasmine.objectContaining({ type: '[Company Setup] Cost Library Import Completed' }));
    });
  });

  describe('unitsImportCompleted', () => {
    it('should create action with correct type when called', () => {
      const action = CompanySetupActions.unitsImportCompleted();
      expect(action.type).toBe('[Company Setup] Units Import Completed');
      expect(action).toEqual(jasmine.objectContaining({ type: '[Company Setup] Units Import Completed' }));
    });
  });

  describe('pollImportStatus', () => {
    it('should create action with correct type when called', () => {
      const action = CompanySetupActions.pollImportStatus();
      expect(action.type).toBe('[Company Setup] Poll Import Status');
      expect(action).toEqual(jasmine.objectContaining({ type: '[Company Setup] Poll Import Status' }));
    });
  });

  describe('pollCostLibraryStatus', () => {
    it('should create action with correct type when called', () => {
      const action = CompanySetupActions.pollCostLibraryStatus();
      expect(action.type).toBe('[Company Setup] Poll Import Status Cost Library');
      expect(action).toEqual(jasmine.objectContaining({ type: '[Company Setup] Poll Import Status Cost Library' }));
    });
  });

  describe('pollUnitsStatus', () => {
    it('should create action with correct type when called', () => {
      const action = CompanySetupActions.pollUnitsStatus();
      expect(action.type).toBe('[Company Setup] Poll Import Status Units');
      expect(action).toEqual(jasmine.objectContaining({ type: '[Company Setup] Poll Import Status Units' }));
    });
  });

  describe('action type uniqueness', () => {
    it('should have unique types across all company setup actions', () => {
      const types = [
        CompanySetupActions.importInProgress().type,
        CompanySetupActions.importCompleted().type,
        CompanySetupActions.costLibraryImportCompleted().type,
        CompanySetupActions.unitsImportCompleted().type,
        CompanySetupActions.pollImportStatus().type,
        CompanySetupActions.pollCostLibraryStatus().type,
        CompanySetupActions.pollUnitsStatus().type,
      ];
      const uniqueTypes = new Set(types);
      expect(uniqueTypes.size).toBe(types.length);
    });
  });
});
