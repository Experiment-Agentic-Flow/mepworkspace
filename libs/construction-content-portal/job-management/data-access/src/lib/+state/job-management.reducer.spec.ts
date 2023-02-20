import * as JobManagementActions from './job-management.actions';
import { JobManagementState, jobManagementReducer } from './job-management.reducer';

describe('JobManagement Reducer', () => {
  describe('open job import dialog', () => {
    it('should open job import popup', () => {
      const action = JobManagementActions.handleJobImportDialog({flag: true});

      const result = jobManagementReducer({ jobImportDialogFlag: true } as JobManagementState, action);

      expect(result).toBeTruthy();
    });
  });

  describe('open add new mfr dialog', () => {
    it('should open add new mfr popup', () => {
      const action = JobManagementActions.handleAddNewMfrDialog({flag: true});

      const result = jobManagementReducer({ addNewMfrDialogFlag: true } as JobManagementState, action);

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

  describe('open add new header dialog', () => {
    it('should open add new header popup', () => {
      const action = JobManagementActions.handleAddNewHeaderDialog({flag: true});

      const result = jobManagementReducer({ addNewHeaderDialogFlag: true } as JobManagementState, action);

      expect(result).toBeTruthy();
    });
  });
});
