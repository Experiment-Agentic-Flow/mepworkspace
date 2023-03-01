import { JobManagementPartialState, initialJobManagementState } from './job-management.reducer';
import * as JobManagementSelectors from './job-management.selectors';

describe('JobManagement Selectors', () => {
  let state: JobManagementPartialState;

  describe('isJobImportDialogVisible', () => {
    it('should return popup visibleflag', () => {
      state = {
        jobManagement: {
          ...initialJobManagementState,
          jobImportDialogFlag: true,
        },
      };
      const result = JobManagementSelectors.isJobImportDialogVisible(state);
      expect(result).toEqual(true);
    });
  });

  describe('isAddNewMfrDialogVisible', () => {
    it('should return popup visibleflag', () => {
      state = {
        jobManagement: {
          ...initialJobManagementState,
          addNewMfrDialogFlag: true,
        },
      };
      const result = JobManagementSelectors.isAddNewMfrDialogVisible(state);
      expect(result).toEqual(true);
    });
  });

  describe('isJobConfigDialogVisible', () => {
    it('should return popup visibleflag', () => {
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
      state = {
        jobManagement: {
          ...initialJobManagementState,
          jobConfigDialog: {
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
          },
        },
      };
      const result = JobManagementSelectors.isJobConfigDialogVisible(state);
      expect(result).toEqual(data);
    });
  });

  describe('isJobTransformDialogVisible', () => {
    it('should return popup visibleflag', () => {
      const data = {
        name: 'Signify',
        flag: true,
        jobTransformData: [{
            id: 1,
            derivedHeader: "Attribute Name 1 $98.45, $34.65, etc",
            derivedValue: "Attribute Value 1 Sample Values",
            derivedUOM: "Attribute UOM 1 Sample Values"
        }]
      }
      state = {
        jobManagement: {
          ...initialJobManagementState,
          jobTransformDialog: {
            name: 'Signify',
            flag: true,
            jobTransformData: [{
                id: 1,
                derivedHeader: "Attribute Name 1 $98.45, $34.65, etc",
                derivedValue: "Attribute Value 1 Sample Values",
                derivedUOM: "Attribute UOM 1 Sample Values"
            }]
          }
        },
      };
      const result = JobManagementSelectors.isJobTransformDialogVisible(state);
      expect(result).toEqual(data);
    });
  });

  describe('addnewHeader', () => {
    it('should return new header', () => {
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
      state = {
        jobManagement: {
          ...initialJobManagementState,
          addNewHeader: {
            id: 123,
            importedFileHeader: 'UPC',
            sampleValue: '1223',
            mappedTo: 'UPC',
            businessRule: 'Rule 1',
            notes: null,
            mapStatus: 'User Created',
            approvalStatus: false,
          },
        },
      };
      const result = JobManagementSelectors.addNewHeaderObj(state);
      expect(result).toEqual(data);
    });
  });

  describe('isAddNewHeaderDialogVisible', () => {
    it('should return popup visibleflag', () => {
      state = {
        jobManagement: {
          ...initialJobManagementState,
          addNewHeaderDialogFlag: true,
        },
      };
      const result = JobManagementSelectors.isAddNewHeaderDialogVisible(state);
      expect(result).toEqual(true);
    });
  });

  describe('isAddNewPropertyDialogVisible', () => {
    it('should return popup visibleflag and selected index', () => {
      const data = {
        selectedIndex: 1,
        flag: true,
      };
      state = {
        jobManagement: {
          ...initialJobManagementState,
          addNewPropertyDialog: data,
        },
      };
      const result = JobManagementSelectors.isAddNewPropertyDialogVisible(state);
      expect(result).toEqual(data);
    });
  });
  
});
