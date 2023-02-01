import { JobManagementPartialState, initialJobManagementState } from './job-management.reducer';
import * as JobManagementSelectors from './job-management.selectors';

describe('JobManagement Selectors', () => {

  let state: JobManagementPartialState;

  describe('isJobImportDialogVisible', () => {
    it('should return popup visibleflag', () => {
      state = {
        jobManagement: {
          ...initialJobManagementState,
          jobImportDialogFlag: true
        }
      }
      const result = JobManagementSelectors.isJobImportDialogVisible(state);
      expect(result).toEqual(true);
    });
  });

  describe('isAddNewMfrDialogVisible', () => {
    it('should return popup visibleflag', () => {
      state = {
        jobManagement: {
          ...initialJobManagementState,
          adddNewMfrDialogFlag: true
        }
      }
      const result = JobManagementSelectors.isAddNewMfrDialogVisible(state);
      expect(result).toEqual(true);
    });
  });

});
