import { AttributeValueMappingDialog } from './../../../../model/src/lib/models/attribute-value-mapping-dialog.model';
import { TestBed } from '@angular/core/testing';
import { JobManagementFacade } from './job-management.facade';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { JobManagementState } from './job-management.reducer';
import * as JobManagementActions from './job-management.actions';
interface TestSchema {
  jobManagement: JobManagementState;
}

describe('JobManagementFacade', () => {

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

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [JobManagementFacade, provideMockStore({})],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('assign job import dialog', () => {
    it('should dispatch an action to open/close job import dialog', () => {
      [true, false].forEach((flag) => {
        const storeMock = TestBed.inject(Store);
        storeMock.dispatch = jasmine.createSpy('dispatch');

        const subject = TestBed.inject(JobManagementFacade);
        subject.handleJobImportDialog(flag);

        expect(storeMock.dispatch).toHaveBeenCalledWith(
          JobManagementActions.handleJobImportDialog({
            flag,
          })
        );
      });
    });
  });

  describe('assign add new mfr dialog', () => {
    it('should dispatch an action to open/close add new mfr dialog', () => {
      [true, false].forEach((flag) => {
        const storeMock = TestBed.inject(Store);
        storeMock.dispatch = jasmine.createSpy('dispatch');

        const subject = TestBed.inject(JobManagementFacade);
        subject.handleAddNewMfrDialog(flag);

        expect(storeMock.dispatch).toHaveBeenCalledWith(
          JobManagementActions.handleAddNewMfrDialog({
            flag,
          })
        );
      });
    });
  });

  // describe('assign job config dialog', () => {
  //   const cases = [
  //     {
  //       name: 'Signify',
  //       flag: false,
  //       jobConfigData: [jobConfigData]
  //     },
  //     {
  //       name: 'Eaton',
  //       flag: true,
  //       jobConfigData: [jobConfigData]
  //     }
  //   ]
  //   cases.forEach((data) => {
  //       it('should dispatch an action to open/close job config dialog and name', () => {
  //         const storeMock = TestBed.inject(Store);
  //         storeMock.dispatch = jasmine.createSpy('dispatch');

  //         const subject = TestBed.inject(JobManagementFacade);
  //         subject.handleJobConfigDialog(data);

  //         expect(storeMock.dispatch).toHaveBeenCalledWith(
  //           JobManagementActions.handleJobConfigDialog({
  //             JobConfigDialog: data,
  //           })
  //         );
  //     });
  //   });
  // });

  // describe('assign attribute value mapping dialog', () => {
  //   const cases = [
  //     {
  //       name: 'Signify',
  //       flag: false,
  //       attributeValueData: []
  //     },
  //     {
  //       name: 'Eaton',
  //       flag: true,
  //       attributeValueData: []
  //     }
  //   ]
  //   cases.forEach((data) => {
  //       it('should dispatch an action to open/close attribute value mapping and name', () => {
  //         const storeMock = TestBed.inject(Store);
  //         storeMock.dispatch = jasmine.createSpy('dispatch');

  //         const subject = TestBed.inject(JobManagementFacade);
  //         subject.handleAttributeValueMappingDialog(data);

  //         expect(storeMock.dispatch).toHaveBeenCalledWith(
  //           JobManagementActions.handleAttributeValueMappingDialog({
  //             AttributeValueMappingDialog: data,
  //           })
  //         );
  //     });
  //   });
  // });


  // describe('assign job config review dialog', () => {
  //   const cases = [
  //     {
  //       name: 'Signify',
  //       flag: false,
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
  //     },
  //     {
  //       name: 'Eaton',
  //       flag: true,
  //       jobConfigReviewData: [{
  //         id: 2,
  //         propertyGroup:null,
  //         importedFileHeader: "GTIN",
  //         sampleValue: "345",
  //         mappedTo: "GTIN Number",
  //         businessRule: 'Rule 1',
  //         notes: "",
  //         mapStatus: "User Input",
  //         approvalStatus: "Not Approved"
  //       }]
  //     }
  //   ]
  //   cases.forEach((data) => {
  //       it('should dispatch an action to open/close job config review dialog and name', () => {
  //         const storeMock = TestBed.inject(Store);
  //         storeMock.dispatch = jasmine.createSpy('dispatch');

  //         const subject = TestBed.inject(JobManagementFacade);
  //         subject.handleJobConfigReviewDialog(data);

  //         expect(storeMock.dispatch).toHaveBeenCalledWith(
  //           JobManagementActions.handleJobConfigReviewDialog({
  //             JobConfigReviewDialog: data,
  //           })
  //         );
  //     });
  //   });
  // });

  // describe('assign job config rework dialog', () => {
  //   const cases = [
  //     {
  //       name: 'Signify',
  //       flag: false,
  //       jobConfigData: [jobConfigData]
  //     },
  //     {
  //       name: 'Eaton',
  //       flag: true,
  //       jobConfigData: [jobConfigData]
  //     }
  //   ]
  //   cases.forEach((data) => {
  //       it('should dispatch an action to open/close job config rework dialog and name', () => {
  //         const storeMock = TestBed.inject(Store);
  //         storeMock.dispatch = jasmine.createSpy('dispatch');

  //         const subject = TestBed.inject(JobManagementFacade);
  //         subject.handleJobConfigReworkDialog(data);

  //         expect(storeMock.dispatch).toHaveBeenCalledWith(
  //           JobManagementActions.handleJobConfigReworkDialog({
  //             JobConfigReworkDialog: data,
  //           })
  //         );
  //     });
  //   });
  // });

  // describe('assign job transform dialog', () => {
  //   const cases = [
  //     {
  //       name: 'Signify',
  //       flag: false,
  //       jobTransformData: [{
  //         id: 1,
  //         derivedHeaderName: "Attribute Name 1",
  //         derivedHeaderValue: "ANSI Code,Amperage Rating",
  //         derivedValueName: "Attribute Value 1",
  //         derivedSampleValue:"HID LightingSignify Electronics1.15/0.4",
  //         derivedUomName: "Attribute UOM 1",
  //         derivedUomValue:"AMP,A ,W"
  //       }]
  //     },
  //     {
  //       name: 'Eaton',
  //       flag: true,
  //       jobTransformData: [{
  //         id: 2,
  //         derivedHeaderName: "Attribute Name2",
  //         derivedHeaderValue: "ANSI Code,Amperage Rating",
  //         derivedValueName: "Attribute Value2",
  //         derivedSampleValue:"HID LightingSignify Electronics1.15/0.4",
  //         derivedUomName: "Attribute UOM2",
  //         derivedUomValue:"AMP,A ,W"
  //       }]
  //     }
  //   ]
  //   cases.forEach((data) => {
  //       it('should dispatch an action to open/close job config dialog and name', () => {
  //         const storeMock = TestBed.inject(Store);
  //         storeMock.dispatch = jasmine.createSpy('dispatch');

  //         const subject = TestBed.inject(JobManagementFacade);
  //         subject.handleJobTransformDialog(data);

  //         expect(storeMock.dispatch).toHaveBeenCalledWith(
  //           JobManagementActions.handleJobTransformDialog({
  //             JobTransformDialog: data,
  //           })
  //         );
  //     });
  //   });
  // });

  describe('assign add new header dialog', () => {
    const cases = [
      {
        flag: false,
        newHeaderData: jobConfigData,
        jobConfigData: [jobConfigData]
      },
      {
        flag: true,
        newHeaderData: jobConfigData,
        jobConfigData: [jobConfigData]
      }
    ]
    cases.forEach((data) => {
      it('should dispatch an action to add new header', () => {
        const storeMock = TestBed.inject(Store);
        storeMock.dispatch = jasmine.createSpy('dispatch');

        const subject = TestBed.inject(JobManagementFacade);
        subject.handleAddNewHeaderDialog(data);

        expect(storeMock.dispatch).toHaveBeenCalledWith(
          JobManagementActions.handleAddNewHeaderDialog({
            AddNewHeaderDialog: data,
          })
        );
      });
    })
  });

  describe('assign add new property dialog', () => {
    const cases = [
      {
        flag: false,
        jobConfigData: jobConfigData
      },
      {
        flag: true,
        jobConfigData: jobConfigData
      }
    ]
    cases.forEach((data) => {
        it('should dispatch an action to open/close add new property dialog', () => {
        const storeMock = TestBed.inject(Store);
        storeMock.dispatch = jasmine.createSpy('dispatch');

        const subject = TestBed.inject(JobManagementFacade);
        subject.handleAddNewPropertyDialog(data);

        expect(storeMock.dispatch).toHaveBeenCalledWith(
          JobManagementActions.handleAddNewPropertyDialog({
            NewPropertyDialog: data,
          })
        );
      });
    });
  });

  describe('assign add new property value dialog', () => {
    const cases = [
      {
        flag: false,
        propertyValueData: propertyValueData
      },
      {
        flag: true,
        propertyValueData: propertyValueData
      }
    ]
    cases.forEach((data) => {
        it('should dispatch an action to open/close add new property value dialog', () => {
        const storeMock = TestBed.inject(Store);
        storeMock.dispatch = jasmine.createSpy('dispatch');

        const subject = TestBed.inject(JobManagementFacade);
        subject.handleAddNewPropertyValueDialog(data);

        expect(storeMock.dispatch).toHaveBeenCalledWith(
          JobManagementActions.handleAddNewPropertyValueDialog({
            NewPropertyValueDialog: data,
          })
        );
      });
    });
  });

  describe('assign confirmation dialog', () => {
    const cases = [
      {
        parentName: "Job Import",
        flag: false,
        message: "confirmation"
      },
      {
        parentName: "Job Import",
        flag: true
      }
    ]
    cases.forEach((data) => {
        it('should dispatch an action to open/close confirmation dialog and parentName, message', () => {
        const storeMock = TestBed.inject(Store);
        storeMock.dispatch = jasmine.createSpy('dispatch');

        const subject = TestBed.inject(JobManagementFacade);
        subject.handleConfirmationDialog(data);

        expect(storeMock.dispatch).toHaveBeenCalledWith(
          JobManagementActions.handleConfirmationDialog({
            ConfirmationDialog: data,
          })
        );
      });
    });
  });

});
