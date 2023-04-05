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
