import * as JobManagementActions from './job-management.actions';
import { JobManagementState, jobManagementReducer } from './job-management.reducer';

describe('JobManagement Reducer', () => {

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

  // describe('open job config dialog', () => {
  //   it('should open job config dialog', () => {
  //     const data = {
  //       name: 'Signify',
  //       flag: true,
  //       jobConfigData: [jobConfigData]
  //     };
  //     const action = JobManagementActions.handleJobConfigDialog({ JobConfigDialog: data });

  //     const result = jobManagementReducer({ jobConfigDialog: { name: '', flag: true } } as JobManagementState, action);

  //     expect(result).toBeTruthy();
  //   });
  // });

  // describe('open attribute value mapping dialog', () => {
  //   it('should open attribute value mapping dialog', () => {
  //     const data = {
  //       name: 'Signify',
  //       flag: true,
  //       attributeValueData: []
  //     };
  //     const action = JobManagementActions.handleAttributeValueMappingDialog({ AttributeValueMappingDialog: data });

  //     const result = jobManagementReducer({ attributeValueMapping: { name: '', flag: true } } as JobManagementState, action);

  //     expect(result).toBeTruthy();
  //   });
  // });

  // describe('open job config review dialog', () => {
  //   it('should open job config review dialog', () => {
  //     const data = {
  //       name: 'Signify',
  //       flag: true,
  //       jobConfigReviewData: [{
  //         id: 1,
  //         propertyGroup:null,
  //         importedFileHeader: "UPC",
  //         sampleValue: "123",
  //         mappedTo: "UPC Number",
  //         businessRule: "Rule 2",
  //         notes: "",
  //         mapStatus: "User Input",
  //         approvalStatus: "Approved"
  //       }]
  //     };
  //     const action = JobManagementActions.handleJobConfigReviewDialog({ JobConfigReviewDialog: data });

  //     const result = jobManagementReducer({ jobConfigReviewDialog: { name: '', flag: true } } as JobManagementState, action);

  //     expect(result).toBeTruthy();
  //   });
  // });

  // describe('open job config rework dialog', () => {
  //   it('should open job config rework dialog', () => {
  //     const data = {
  //       name: 'Signify',
  //       flag: true,
  //       jobConfigData: [jobConfigData]
  //     };
  //     const action = JobManagementActions.handleJobConfigReworkDialog({ JobConfigReworkDialog: data });

  //     const result = jobManagementReducer({ jobConfigReviewDialog: { name: '', flag: true } } as JobManagementState, action);

  //     expect(result).toBeTruthy();
  //   });
  // });

  // describe('open job transform dialog', () => {
  //   it('should open job transform dialog', () => {
  //     const data = {
  //       name: 'Signify',
  //       flag: true,
  //       jobTransformData: [{
  //         id: 1,
  //         derivedHeaderName: "Attribute Name 1",
  //         derivedHeaderValue: "ANSI Code,Amperage Rating",
  //         derivedValueName: "Attribute Value 1",
  //         derivedSampleValue:"HID LightingSignify Electronics1.15/0.4",
  //         derivedUomName: "Attribute UOM 1",
  //         derivedUomValue:"AMP,A ,W"
  //       }]
  //     };
  //     const action = JobManagementActions.handleJobTransformDialog({ JobTransformDialog: data });

  //     const result = jobManagementReducer({ jobConfigDialog: { name: '', flag: true } } as JobManagementState, action);

  //     expect(result).toBeTruthy();
  //   });
  // });

  describe('add new header', () => {
    it('should handle add new header', () => {
      const data = {
        flag: false,
        newHeaderData: jobConfigData,
        jobConfigData: [jobConfigData]
      }
      const action = JobManagementActions.handleAddNewHeaderDialog({ AddNewHeaderDialog: data });

      const result = jobManagementReducer({ addNewHeaderDialog: data } as JobManagementState, action);

      expect(result).toBeTruthy();
    });
  });

  describe('open add new property dialog', () => {
    it('should open add new property popup', () => {
      const data = {
        flag: true,
        jobConfigData: jobConfigData
      };
      const action = JobManagementActions.handleAddNewPropertyDialog({ NewPropertyDialog: data });

      const result = jobManagementReducer({ addNewPropertyDialog: data } as JobManagementState, action);

      expect(result).toBeTruthy();
    });
  });

  describe('open add new property value dialog', () => {
    it('should open add new property value popup', () => {
      const data = {
        flag: true,
        propertyValueData: propertyValueData
      };
      const action = JobManagementActions.handleAddNewPropertyValueDialog({ NewPropertyValueDialog: data });

      const result = jobManagementReducer({ addNewPropertyValueDialog: data } as JobManagementState, action);

      expect(result).toBeTruthy();
    });
  });

  describe('open confirmation dialog', () => {
    it('should open confirmation popup', () => {
      const data = {
        parentName: "Job Import",
        flag: true
      };
      const action = JobManagementActions.handleConfirmationDialog({ ConfirmationDialog: data });

      const result = jobManagementReducer({ confirmationDialog: data } as JobManagementState, action);

      expect(result).toBeTruthy();
    });
  });

});
