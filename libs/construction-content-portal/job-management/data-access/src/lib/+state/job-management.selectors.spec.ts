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
          approvalStatus: "Approved"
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
              approvalStatus: "Approved"
            }]
          },
        },
      };
      const result = JobManagementSelectors.isJobConfigDialogVisible(state);
      expect(result).toEqual(data);
    });
  });

  describe('isJobConfigReviewDialogVisible', () => {
    it('should return popup visibleflag', () => {
      const data = {
        name: 'Signify',
        flag: true,
        jobConfigReviewData: [{
          id: 1,
          propertyGroup:null,
          importedFileHeader: "UPC",
          sampleValue: "123",
          mappedTo: "UPC Number",
          businessRule: "Rule 2",
          notes: "",
          mapStatus: "User Input",
          approvalStatus: "Approved"
        }]
      };
      state = {
        jobManagement: {
          ...initialJobManagementState,
          jobConfigReviewDialog: {
            name: 'Signify',
            flag: true,
            jobConfigReviewData: [{
              id: 1,
              propertyGroup:null,
              importedFileHeader: "UPC",
              sampleValue: "123",
              mappedTo: "UPC Number",
              businessRule: "Rule 2",
              notes: "",
              mapStatus: "User Input",
              approvalStatus: "Approved"
            }]
          },
        },
      };
      const result = JobManagementSelectors.isJobConfigReviewDialogVisible(state);
      expect(result).toEqual(data);
    });
  });

  describe('isJobConfigReworkDialogVisible', () => {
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
          approvalStatus: "Approved"
        }]
      };
      state = {
        jobManagement: {
          ...initialJobManagementState,
          jobConfigReworkDialog: {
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
              approvalStatus: "Approved"
            }]
          },
        },
      };
      const result = JobManagementSelectors.isJobConfigReworkDialogVisible(state);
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
            derivedHeaderName: "Attribute Name 1",
            derivedHeaderValue: "ANSI Code,Amperage Rating",
            derivedValueName: "Attribute Value 1",
            derivedSampleValue:"HID LightingSignify Electronics1.15/0.4",
            derivedUomName: "Attribute UOM 1",
            derivedUomValue:"AMP,A ,W"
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
                derivedHeaderName: "Attribute Name 1",
                derivedHeaderValue: "ANSI Code,Amperage Rating",
                derivedValueName: "Attribute Value 1",
                derivedSampleValue:"HID LightingSignify Electronics1.15/0.4",
                derivedUomName: "Attribute UOM 1",
                derivedUomValue:"AMP,A ,W"
            }]
          }
        },
      };
      const result = JobManagementSelectors.isJobTransformDialogVisible(state);
      expect(result).toEqual(data);
    });
  });

  describe('isAddNewHeaderDialogVisible', () => {
    it('should return new header', () => {
      const data = {
        flag: true,
        newHeaderData: {
          id: 1,
          importedFileHeader: "UPC",
          sampleValue: "123",
          mappedTo: "UPC Number",
          businessRule: "Rule 2",
          notes: "",
          mapStatus: "User Input",
          approvalStatus: "Approved"
        },
        jobConfigData: [{
          id: 1,
          importedFileHeader: "UPC",
          sampleValue: "123",
          mappedTo: "UPC Number",
          businessRule: "Rule 2",
          notes: "",
          mapStatus: "User Input",
          approvalStatus: "Approved"
        }]
      }
      state = {
        jobManagement: {
          ...initialJobManagementState,
          addNewHeaderDialog: {
            flag: true,
            newHeaderData: {
              id: 1,
              importedFileHeader: "UPC",
              sampleValue: "123",
              mappedTo: "UPC Number",
              businessRule: "Rule 2",
              notes: "",
              mapStatus: "User Input",
              approvalStatus: "Approved"
            },
            jobConfigData: [{
              id: 1,
              importedFileHeader: "UPC",
              sampleValue: "123",
              mappedTo: "UPC Number",
              businessRule: "Rule 2",
              notes: "",
              mapStatus: "User Input",
              approvalStatus: "Approved"
            }]
          },
        },
      };
      const result = JobManagementSelectors.isAddNewHeaderDialogVisible(state);
      expect(result).toEqual(data);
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

  describe('isConfirmationDialogVisible', () => {
    it('should return popup visibleflag, parentName and message', () => {
      const data = {
        parentName: "Job Import",
        flag: true
      };
      state = {
        jobManagement: {
          ...initialJobManagementState,
          confirmationDialog: data,
        },
      };
      const result = JobManagementSelectors.isConfirmationDialogVisible(state);
      expect(result).toEqual(data);
    });
  });

});
