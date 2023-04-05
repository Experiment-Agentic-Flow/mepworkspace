import { JobManagementPartialState, initialJobManagementState } from './job-management.reducer';
import * as JobManagementSelectors from './job-management.selectors';

describe('JobManagement Selectors', () => {
  let state: JobManagementPartialState;

  const jobConfigData = {
    id: 1,
    importedFileHeader: "UPC",
    sampleValue: "123",
    mappedTo: "UPC Number",
    businessRule: "Rule 2",
    notes: "",
    mapStatus: "User Input",
    approvalStatus: "Appoved"
  }

  const propertyValueData = {
    id: 1,
    providedName: "PropertyName",
    mappedTo: "Property Value",
    mapStatus: "User Input"
  }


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

  describe('isAddNewHeaderDialogVisible', () => {
    it('should return new header', () => {
      const data = {
        flag: true,
        newHeaderData: jobConfigData,
        jobConfigData: [jobConfigData]
      }
      state = {
        jobManagement: {
          ...initialJobManagementState,
          addNewHeaderDialog: {
            flag: true,
            newHeaderData: jobConfigData,
            jobConfigData: [jobConfigData]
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
        flag: true,
        jobConfigData: jobConfigData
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

  describe('isAddNewPropertyValueDialogVisible', () => {
    it('should return popup visibleflag and selected index', () => {
      const data = {
        flag: true,
        propertyValueData: propertyValueData
      };
      state = {
        jobManagement: {
          ...initialJobManagementState,
          addNewPropertyValueDialog: data,
        },
      };
      const result = JobManagementSelectors.isAddNewPropertyValueDialogVisible(state);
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
