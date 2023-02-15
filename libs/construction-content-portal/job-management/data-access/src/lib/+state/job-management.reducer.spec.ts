import * as JobManagementActions from './job-management.actions';
import { JobManagementState, jobManagementReducer } from './job-management.reducer';

describe('JobManagement Reducer', () => {
  describe('open job import popup', () => {
    it('should open job import popup', () => {
      const action = JobManagementActions.handleJobImportDialog({flag: true});

      const result = jobManagementReducer({ jobImportDialogFlag: true } as JobManagementState, action);

      expect(result).toBeTruthy();
    });
  });

  describe('open add new mfr popup', () => {
    it('should open add new mfr popup', () => {
      const action = JobManagementActions.handleAddNewMfrDialog({flag: true});

      const result = jobManagementReducer({ adddNewMfrDialogFlag: true } as JobManagementState, action);

      expect(result).toBeTruthy();
    });
  });

  describe('open job config dialog', () => {
    it('should open add new mfr popup', () => {
      const data = {
        name: "Signify",
        flag: true
      };
      const action = JobManagementActions.handleJobConfigDialog({JobConfigDialog: data});

      const result = jobManagementReducer({ jobConfigDialog: {name: "", flag: true} } as JobManagementState, action);

      expect(result).toBeTruthy();
    });
  });
});
