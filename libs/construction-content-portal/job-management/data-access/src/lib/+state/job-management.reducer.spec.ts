import * as JobManagementActions from './job-management.actions';
import { JobManagementState, jobManagementReducer } from './job-management.reducer';

describe('JobManagement Reducer', () => {
  describe('open job import dialog', () => {
    it('should open job import dialog', () => {
      const action = JobManagementActions.handleJobImportDialog({ flag: true });

      const result = jobManagementReducer({ jobImportDialogFlag: true } as JobManagementState, action);

      expect(result).toBeTruthy();
    });
  });

  describe('open add new mfr dialog', () => {
    it('should open add new mfr dialog', () => {
      const action = JobManagementActions.handleAddNewMfrDialog({ flag: true });

      const result = jobManagementReducer({ addNewMfrDialogFlag: true } as JobManagementState, action);

      expect(result).toBeTruthy();
    });
  });

  describe('open job config dialog', () => {
    it('should open job config dialog', () => {
      const data = {
        name: 'Signify',
        flag: true,
        jobConfigData: [{
          id: 1,
          importedFileHeader: "UPC",
          sampleValue: "123",
          mappedTo: "UPC Number",
          businessRule: "Rule 2",
          notes: "",
          mapStatus: "User Input",
          approvalStatus: true
        }]
      };
      const action = JobManagementActions.handleJobConfigDialog({ JobConfigDialog: data });

      const result = jobManagementReducer({ jobConfigDialog: { name: '', flag: true } } as JobManagementState, action);

      expect(result).toBeTruthy();
    });
  });

  describe('open job transform dialog', () => {
    it('should open job transform dialog', () => {
      const data = {
        name: 'Signify',
        flag: true,
        jobTransformData: [{
            id: 1,
            derivedHeader: "Attribute Name 1 $98.45, $34.65, etc",
            derivedValue: "Attribute Value 1 Sample Values",
            derivedUOM: "Attribute UOM 1 Sample Values"
        }]
      };
      const action = JobManagementActions.handleJobTransformDialog({ JobTransformDialog: data });

      const result = jobManagementReducer({ jobConfigDialog: { name: '', flag: true } } as JobManagementState, action);

      expect(result).toBeTruthy();
    });
  });

  describe('add new header', () => {
    it('should handle add new header', () => {
      const data = {
        id: 123,
        importedFileHeader: 'UPC',
        sampleValue: '1223',
        mappedTo: 'UPC',
        businessRule: 'Rule 1',
        notes: null,
        mapStatus: 'User Created',
        approvalStatus: false,
      };
      const action = JobManagementActions.addNewHeader({ AddNewHeader: data });

      const result = jobManagementReducer({ addNewHeader: data } as JobManagementState, action);

      expect(result).toBeTruthy();
    });
  });

  describe('open add new header dialog', () => {
    it('should open add new header popup', () => {
      const action = JobManagementActions.handleAddNewHeaderDialog({ flag: true });

      const result = jobManagementReducer({ addNewHeaderDialogFlag: true } as JobManagementState, action);

      expect(result).toBeTruthy();
    });
  });

  describe('open add new property dialog', () => {
    it('should open add new property popup', () => {
      const data = {
        selectedIndex: 1,
        flag: true,
      };
      const action = JobManagementActions.handleAddNewPropertyDialog({ NewPropertyDialog: data });

      const result = jobManagementReducer({ addNewPropertyDialog: data } as JobManagementState, action);

      expect(result).toBeTruthy();
    });
  });

});
